mod select;

#[cfg(target_os = "linux")]
mod linux;
#[cfg(not(any(target_os = "linux", target_os = "windows")))]
mod other;
#[cfg(target_os = "windows")]
mod windows;

use serde::Serialize;

#[derive(Debug, Clone, Serialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct NowPlaying {
    pub available: bool,
    pub title: Option<String>,
    pub artist: Option<String>,
    pub status: PlaybackStatus,
    pub volume: Option<u8>,
}

#[derive(Debug, Clone, Copy, Serialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub enum PlaybackStatus {
    Playing,
    Paused,
    Stopped,
    Idle,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum MediaAction {
    Previous,
    Play,
    Pause,
    Next,
}

impl MediaAction {
    pub fn parse(action: &str) -> Result<Self, String> {
        match action {
            "previous" => Ok(Self::Previous),
            "play" => Ok(Self::Play),
            "pause" => Ok(Self::Pause),
            "next" => Ok(Self::Next),
            _ => Err(format!("Unknown media action: {action}")),
        }
    }
}

impl NowPlaying {
    pub fn idle() -> Self {
        Self {
            available: true,
            title: None,
            artist: None,
            status: PlaybackStatus::Idle,
            volume: None,
        }
    }
}

pub fn volume_to_percent(level: f64) -> u8 {
    (level.clamp(0.0, 1.0) * 100.0).round() as u8
}

pub fn percent_to_volume(percent: u8) -> f64 {
    f64::from(percent.min(100)) / 100.0
}

pub fn snapshot() -> NowPlaying {
    platform_snapshot().unwrap_or_else(|_| NowPlaying::idle())
}

pub fn control(action: MediaAction) -> Result<(), String> {
    platform_control(action)
}

pub fn set_volume(percent: u8) -> Result<(), String> {
    platform_set_volume(percent.min(100))
}

#[cfg(target_os = "linux")]
fn platform_snapshot() -> Result<NowPlaying, String> {
    linux::snapshot()
}

#[cfg(target_os = "linux")]
fn platform_control(action: MediaAction) -> Result<(), String> {
    linux::control(action)
}

#[cfg(target_os = "linux")]
fn platform_set_volume(percent: u8) -> Result<(), String> {
    linux::set_volume(percent)
}

#[cfg(target_os = "windows")]
fn platform_snapshot() -> Result<NowPlaying, String> {
    windows::snapshot()
}

#[cfg(target_os = "windows")]
fn platform_control(action: MediaAction) -> Result<(), String> {
    windows::control(action)
}

#[cfg(target_os = "windows")]
fn platform_set_volume(percent: u8) -> Result<(), String> {
    windows::set_volume(percent)
}

#[cfg(not(any(target_os = "linux", target_os = "windows")))]
fn platform_snapshot() -> Result<NowPlaying, String> {
    other::snapshot()
}

#[cfg(not(any(target_os = "linux", target_os = "windows")))]
fn platform_control(action: MediaAction) -> Result<(), String> {
    other::control(action)
}

#[cfg(not(any(target_os = "linux", target_os = "windows")))]
fn platform_set_volume(_percent: u8) -> Result<(), String> {
    other::set_volume()
}

#[tauri::command]
pub fn now_playing() -> NowPlaying {
    snapshot()
}

#[tauri::command]
pub fn media_control(action: String) -> Result<(), String> {
    control(MediaAction::parse(&action)?)
}

#[tauri::command]
pub fn media_volume(percent: u8) -> Result<(), String> {
    set_volume(percent)
}

#[cfg(test)]
mod tests {
    use super::{percent_to_volume, volume_to_percent};

    #[test]
    fn converts_volume_between_fraction_and_percent() {
        assert_eq!(volume_to_percent(0.0), 0);
        assert_eq!(volume_to_percent(0.5), 50);
        assert_eq!(volume_to_percent(1.0), 100);
        assert_eq!(volume_to_percent(1.4), 100);
        assert_eq!(percent_to_volume(40), 0.4);
        assert_eq!(percent_to_volume(140), 1.0);
    }
}
