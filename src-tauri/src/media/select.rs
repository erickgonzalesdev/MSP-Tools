#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SessionCandidate {
    pub id: String,
    pub playing: bool,
}

pub fn is_spotify_id(id: &str) -> bool {
    id.to_ascii_lowercase().contains("spotify")
}

pub fn select_spotify_session(sessions: &[SessionCandidate]) -> Option<usize> {
    let spotify: Vec<(usize, &SessionCandidate)> = sessions
        .iter()
        .enumerate()
        .filter(|(_, session)| is_spotify_id(&session.id))
        .collect();

    spotify
        .iter()
        .find(|(_, session)| session.playing)
        .or_else(|| spotify.first())
        .map(|(index, _)| *index)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn idle_when_no_sessions_exist() {
        assert_eq!(select_spotify_session(&[]), None);
    }

    #[test]
    fn ignores_sessions_that_are_not_spotify() {
        let sessions = [
            SessionCandidate {
                id: "chrome".into(),
                playing: true,
            },
            SessionCandidate {
                id: "vlc".into(),
                playing: true,
            },
        ];
        assert_eq!(select_spotify_session(&sessions), None);
    }

    #[test]
    fn selects_the_spotify_session() {
        let sessions = [
            SessionCandidate {
                id: "org.mpris.MediaPlayer2.chrome".into(),
                playing: true,
            },
            SessionCandidate {
                id: "org.mpris.MediaPlayer2.spotify".into(),
                playing: false,
            },
        ];
        assert_eq!(select_spotify_session(&sessions), Some(1));
    }

    #[test]
    fn prefers_a_playing_spotify_session() {
        let sessions = [
            SessionCandidate {
                id: "Spotify.exe".into(),
                playing: false,
            },
            SessionCandidate {
                id: "SpotifyAB.SpotifyMusic".into(),
                playing: true,
            },
        ];
        assert_eq!(select_spotify_session(&sessions), Some(1));
    }
}
