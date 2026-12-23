use std::collections::HashMap;

use zbus::blocking::{Connection, Proxy};
use zbus::zvariant::OwnedValue;

use super::select::{select_spotify_session, SessionCandidate};
use super::{volume_to_percent, MediaAction, NowPlaying, PlaybackStatus};

const PLAYER_PATH: &str = "/org/mpris/MediaPlayer2";
const PLAYER_IFACE: &str = "org.mpris.MediaPlayer2.Player";

pub fn snapshot() -> Result<NowPlaying, String> {
    let Some(session) = spotify_session()? else {
        return Ok(NowPlaying::idle());
    };
    read_session(&session)
}

pub fn control(action: MediaAction) -> Result<(), String> {
    let session = spotify_session()?.ok_or_else(|| "Spotify is not playing".to_string())?;
    let connection = Connection::session().map_err(|error| error.to_string())?;
    let proxy = player_proxy(&connection, &session)?;
    let method = match action {
        MediaAction::Previous => "Previous",
        MediaAction::Play => "Play",
        MediaAction::Pause => "Pause",
        MediaAction::Next => "Next",
    };
    proxy
        .call::<_, _, ()>(method, &())
        .map_err(|error| error.to_string())
}

pub fn set_volume(percent: u8) -> Result<(), String> {
    let session = spotify_session()?.ok_or_else(|| "Spotify is not playing".to_string())?;
    let connection = Connection::session().map_err(|error| error.to_string())?;
    let proxy = player_proxy(&connection, &session)?;
    proxy
        .set_property("Volume", super::percent_to_volume(percent))
        .map_err(|error| error.to_string())
}

fn spotify_session() -> Result<Option<String>, String> {
    let connection = Connection::session().map_err(|error| error.to_string())?;
    let dbus = Proxy::new(
        &connection,
        "org.freedesktop.DBus",
        "/org/freedesktop/DBus",
        "org.freedesktop.DBus",
    )
    .map_err(|error| error.to_string())?;
    let names: Vec<String> = dbus
        .call("ListNames", &())
        .map_err(|error| error.to_string())?;

    let mut candidates = Vec::new();
    let mut ids = Vec::new();
    for name in names {
        if !name.starts_with("org.mpris.MediaPlayer2.") {
            continue;
        }
        let playing = read_session(&name)
            .map(|snapshot| snapshot.status == PlaybackStatus::Playing)
            .unwrap_or(false);
        candidates.push(SessionCandidate {
            id: name.clone(),
            playing,
        });
        ids.push(name);
    }

    Ok(select_spotify_session(&candidates).map(|index| ids[index].clone()))
}

fn read_session(name: &str) -> Result<NowPlaying, String> {
    let connection = Connection::session().map_err(|error| error.to_string())?;
    let proxy = player_proxy(&connection, name)?;
    let status = match proxy
        .get_property::<String>("PlaybackStatus")
        .unwrap_or_else(|_| "Stopped".into())
        .as_str()
    {
        "Playing" => PlaybackStatus::Playing,
        "Paused" => PlaybackStatus::Paused,
        _ => PlaybackStatus::Stopped,
    };
    let metadata = proxy
        .get_property::<HashMap<String, OwnedValue>>("Metadata")
        .unwrap_or_default();
    let title = metadata_text(&metadata, "xesam:title");
    let artist = metadata_artist(&metadata);
    if title.is_none() && status == PlaybackStatus::Stopped {
        return Ok(NowPlaying::idle());
    }
    let volume = proxy
        .get_property::<f64>("Volume")
        .ok()
        .map(volume_to_percent);
    Ok(NowPlaying {
        available: true,
        title,
        artist,
        status,
        volume,
    })
}

fn player_proxy<'a>(connection: &'a Connection, name: &'a str) -> Result<Proxy<'a>, String> {
    Proxy::new(connection, name, PLAYER_PATH, PLAYER_IFACE).map_err(|error| error.to_string())
}

fn metadata_text(metadata: &HashMap<String, OwnedValue>, key: &str) -> Option<String> {
    let value = metadata.get(key)?;
    String::try_from(value.clone())
        .ok()
        .filter(|text| !text.is_empty())
}

fn metadata_artist(metadata: &HashMap<String, OwnedValue>) -> Option<String> {
    let value = metadata.get("xesam:artist")?;
    if let Ok(artists) = Vec::<String>::try_from(value.clone()) {
        let joined = artists
            .into_iter()
            .filter(|artist| !artist.is_empty())
            .collect::<Vec<_>>()
            .join(", ");
        return (!joined.is_empty()).then_some(joined);
    }
    metadata_text(metadata, "xesam:artist")
}
