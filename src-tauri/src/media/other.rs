use super::{MediaAction, NowPlaying};

pub fn snapshot() -> Result<NowPlaying, String> {
    Ok(NowPlaying::idle())
}

pub fn control(_action: MediaAction) -> Result<(), String> {
    Err("Spotify control is unavailable on this desktop build".into())
}

pub fn set_volume() -> Result<(), String> {
    Err("Spotify volume is unavailable on this desktop build".into())
}
