use windows::Media::Control::{
    GlobalSystemMediaTransportControlsSession, GlobalSystemMediaTransportControlsSessionManager,
    GlobalSystemMediaTransportControlsSessionPlaybackStatus,
};
use windows::Win32::System::Com::{CoInitializeEx, COINIT_MULTITHREADED};

use super::select::{select_spotify_session, SessionCandidate};
use super::{MediaAction, NowPlaying, PlaybackStatus};

pub fn snapshot() -> Result<NowPlaying, String> {
    let Some(session) = spotify_session()? else {
        return Ok(NowPlaying::idle());
    };
    read_session(&session)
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
    })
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
