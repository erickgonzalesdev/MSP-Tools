use windows::core::Interface;
use windows::Media::Control::{
    GlobalSystemMediaTransportControlsSession, GlobalSystemMediaTransportControlsSessionManager,
    GlobalSystemMediaTransportControlsSessionPlaybackStatus,
};
use windows::Win32::Foundation::CloseHandle;
use windows::Win32::Media::Audio::Endpoints::IAudioEndpointVolume;
use windows::Win32::Media::Audio::{
    eConsole, eRender, IAudioSessionControl2, IAudioSessionEnumerator, IAudioSessionManager2,
    IMMDeviceEnumerator, ISimpleAudioVolume, MMDeviceEnumerator,
};
use windows::Win32::System::Com::{
    CoCreateInstance, CoInitializeEx, CLSCTX_ALL, COINIT_MULTITHREADED,
};
use windows::Win32::System::Threading::{
    OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION,
};

use super::select::{select_spotify_session, SessionCandidate};
use super::{percent_to_volume, volume_to_percent, MediaAction, NowPlaying, PlaybackStatus};

pub fn snapshot() -> Result<NowPlaying, String> {
    let mut now = match spotify_session()? {
        Some(session) => read_session(&session)?,
        None => NowPlaying::idle(),
    };
    if now.volume.is_none() {
        now.volume = read_volume();
    }
    Ok(now)
}

pub fn control(action: MediaAction) -> Result<(), String> {
    let session = spotify_session()?.ok_or_else(|| "Spotify is not playing".to_string())?;
    let accepted = match action {
        MediaAction::Previous => session.TrySkipPreviousAsync().and_then(|op| op.get()),
        MediaAction::Play => session.TryPlayAsync().and_then(|op| op.get()),
        MediaAction::Pause => session.TryPauseAsync().and_then(|op| op.get()),
        MediaAction::Next => session.TrySkipNextAsync().and_then(|op| op.get()),
    }
    .map_err(|error| error.to_string())?;
    if accepted {
        Ok(())
    } else {
        Err("Spotify did not accept the playback command".into())
    }
}

pub fn set_volume(percent: u8) -> Result<(), String> {
    init_com();
    let level = percent_to_volume(percent) as f32;
    let sessions = spotify_volumes()?;
    if sessions.is_empty() {
        return set_endpoint_volume(level);
    }
    for volume in sessions {
        unsafe { volume.SetMasterVolume(level, std::ptr::null()) }
            .map_err(|error| error.to_string())?;
    }
    Ok(())
}

fn spotify_session() -> Result<Option<GlobalSystemMediaTransportControlsSession>, String> {
    init_com();
    let manager = GlobalSystemMediaTransportControlsSessionManager::RequestAsync()
        .and_then(|op| op.get())
        .map_err(|error| error.to_string())?;
    let sessions = manager.GetSessions().map_err(|error| error.to_string())?;
    let count = sessions.Size().map_err(|error| error.to_string())?;

    let mut candidates = Vec::new();
    let mut handles = Vec::new();
    for index in 0..count {
        let session = sessions.GetAt(index).map_err(|error| error.to_string())?;
        let id = session
            .SourceAppUserModelId()
            .map(|value| value.to_string())
            .unwrap_or_default();
        let playing = session
            .GetPlaybackInfo()
            .ok()
            .and_then(|info| info.PlaybackStatus().ok())
            == Some(GlobalSystemMediaTransportControlsSessionPlaybackStatus::Playing);
        candidates.push(SessionCandidate { id, playing });
        handles.push(session);
    }

    Ok(select_spotify_session(&candidates).map(|index| handles.swap_remove(index)))
}

fn read_session(session: &GlobalSystemMediaTransportControlsSession) -> Result<NowPlaying, String> {
    let status = session
        .GetPlaybackInfo()
        .ok()
        .and_then(|info| info.PlaybackStatus().ok())
        .map(map_status)
        .unwrap_or(PlaybackStatus::Stopped);
    let properties = session
        .TryGetMediaPropertiesAsync()
        .and_then(|op| op.get())
        .map_err(|error| error.to_string())?;
    let title = properties
        .Title()
        .ok()
        .map(|value| value.to_string())
        .filter(|value| !value.is_empty());
    let artist = properties
        .Artist()
        .ok()
        .map(|value| value.to_string())
        .filter(|value| !value.is_empty());
    if title.is_none() && status == PlaybackStatus::Stopped {
        return Ok(NowPlaying::idle());
    }
    Ok(NowPlaying {
        available: true,
        title,
        artist,
        status,
        volume: read_volume(),
    })
}

fn read_volume() -> Option<u8> {
    init_com();
    if let Ok(sessions) = spotify_volumes() {
        if let Some(volume) = sessions.first() {
            if let Ok(level) = unsafe { volume.GetMasterVolume() } {
                return Some(volume_to_percent(f64::from(level)));
            }
        }
    }
    endpoint_volume()
        .ok()
        .and_then(|volume| unsafe { volume.GetMasterVolumeLevelScalar() }.ok())
        .map(|level| volume_to_percent(f64::from(level)))
}

fn set_endpoint_volume(level: f32) -> Result<(), String> {
    let volume = endpoint_volume()?;
    unsafe { volume.SetMasterVolumeLevelScalar(level, std::ptr::null()) }
        .map_err(|error| error.to_string())
}

fn endpoint_volume() -> Result<IAudioEndpointVolume, String> {
    let device = default_device()?;
    unsafe { device.Activate::<IAudioEndpointVolume>(CLSCTX_ALL, None) }
        .map_err(|error| error.to_string())
}

fn default_device() -> Result<windows::Win32::Media::Audio::IMMDevice, String> {
    let enumerator: IMMDeviceEnumerator =
        unsafe { CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL) }
            .map_err(|error| error.to_string())?;
    unsafe { enumerator.GetDefaultAudioEndpoint(eRender, eConsole) }.map_err(|error| error.to_string())
}

fn spotify_volumes() -> Result<Vec<ISimpleAudioVolume>, String> {
    let device = default_device()?;
    let manager: IAudioSessionManager2 = unsafe { device.Activate(CLSCTX_ALL, None) }
        .map_err(|error| error.to_string())?;
    let enumerator: IAudioSessionEnumerator =
        unsafe { manager.GetSessionEnumerator() }.map_err(|error| error.to_string())?;
    let count = unsafe { enumerator.GetCount() }.map_err(|error| error.to_string())?;
    let mut volumes = Vec::new();
    for index in 0..count {
        let control = unsafe { enumerator.GetSession(index) }.map_err(|error| error.to_string())?;
        let control2: IAudioSessionControl2 = control.cast().map_err(|error| error.to_string())?;
        let process_id = unsafe { control2.GetProcessId() }.unwrap_or(0);
        if process_id == 0 || !is_spotify_process(process_id) {
            continue;
        }
        let volume: ISimpleAudioVolume = control.cast().map_err(|error| error.to_string())?;
        volumes.push(volume);
    }
    Ok(volumes)
}

fn is_spotify_process(process_id: u32) -> bool {
    let Ok(handle) = (unsafe { OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, process_id) })
    else {
        return false;
    };
    let mut buffer = [0u16; 260];
    let mut size = buffer.len() as u32;
    let named = unsafe {
        QueryFullProcessImageNameW(
            handle,
            PROCESS_NAME_WIN32,
            windows::core::PWSTR(buffer.as_mut_ptr()),
            &mut size,
        )
    };
    unsafe {
        let _ = CloseHandle(handle);
    }
    if named.is_err() {
        return false;
    }
    let path = String::from_utf16_lossy(&buffer[..size as usize]).to_ascii_lowercase();
    path.ends_with("\\spotify.exe")
}

fn map_status(status: GlobalSystemMediaTransportControlsSessionPlaybackStatus) -> PlaybackStatus {
    match status {
        GlobalSystemMediaTransportControlsSessionPlaybackStatus::Playing => PlaybackStatus::Playing,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus::Paused => PlaybackStatus::Paused,
        _ => PlaybackStatus::Stopped,
    }
}

fn init_com() {
    unsafe {
        let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
    }
}
