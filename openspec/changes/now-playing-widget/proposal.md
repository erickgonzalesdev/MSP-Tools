# Proposal: Now playing widget

## Why

Office Spotify is controlled by leaving the dashboard and switching to the Spotify window. The desktop dashboard on that same PC should show what is playing and let an operator pause, play, and skip without changing windows.

## What Changes

- Add a now-playing widget that shows the current Spotify track, artist, and playback state from the computer running the dashboard.
- Add previous, play/pause, and next controls on that widget.
- Show the widget on the classic page and the wallboard, and let edit mode hide or reorder it like the other tiles.
- Keep the controls available in kiosk mode so a fullscreen office display can still pause the music.
- On the desktop app, read and control the local Spotify session. Do not require a Spotify login.
- On the static web build, show the widget in an unavailable state, because a browser page cannot control another app on the PC.

## Capabilities

### New Capabilities

- `dashboard-media`: Local now-playing display and playback controls for Spotify on the computer running the dashboard.

### Modified Capabilities

- None. Page layout, branding, and tile editing stay as they are. The new widget is covered by `dashboard-media`.

## Impact

- Frontend: a now-playing tile on the classic page and the wallboard, plus the saved page document so the tile can be hidden and reordered.
- Desktop: Tauri commands that read the local Spotify session and send previous, play, pause, and next.
- Web: the same widget UI, with playback control marked unavailable.
- Out of scope: Spotify Web API login, playlists, search, queue, volume, seeking, launching Spotify, controlling Spotify on another computer, controlling non-Spotify players, and a Glance-style config file for placing widgets.
