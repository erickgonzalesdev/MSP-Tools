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
        }
    }
}

pub fn snapshot() -> NowPlaying {
    platform_snapshot().unwrap_or_else(|_| NowPlaying::idle())
}

pub fn control(action: MediaAction) -> Result<(), String> {
    platform_control(action)
}

#[cfg(target_os = "linux")]
fn platform_snapshot() -> Result<NowPlaying, String> {
    linux::snapshot()
}

#[cfg(target_os = "linux")]
fn platform_control(action: MediaAction) -> Result<(), String> {
    linux::control(action)
}

#[cfg(target_os = "windows")]
fn platform_snapshot() -> Result<NowPlaying, String> {
    windows::snapshot()
}

#[cfg(target_os = "windows")]
fn platform_control(action: MediaAction) -> Result<(), String> {
    windows::control(action)
}

#[cfg(not(any(target_os = "linux", target_os = "windows")))]
fn platform_snapshot() -> Result<NowPlaying, String> {
    other::snapshot()
}

#[cfg(not(any(target_os = "linux", target_os = "windows")))]
fn platform_control(action: MediaAction) -> Result<(), String> {
    other::control(action)
}

#[tauri::command]
pub fn now_playing() -> NowPlaying {
    snapshot()
}

#[tauri::command]
pub fn media_control(action: String) -> Result<(), String> {
    control(MediaAction::parse(&action)?)
}
