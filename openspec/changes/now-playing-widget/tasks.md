# Tasks: Now playing widget

## 1. Local Spotify session

- [x] 1.1 Add a desktop media snapshot and previous, play, pause, and next commands that target the local Spotify session, and verify a Rust test covers an idle session and a Spotify session selection
- [x] 1.2 Expose those commands to the frontend and verify the desktop app returns the current title, artist, and playback state while Spotify is playing
- [x] 1.3 Leave the static web build without a media command path and verify the web build still serves the dashboard

## 2. Widget and page placement

- [x] 2.1 Add a now-playing tile to the default classic and wallboard layouts and verify a unit test loads that tile on both pages
- [x] 2.2 Insert the now-playing tile when a saved page does not already contain one and verify a unit test upgrades an older saved document
- [x] 2.3 Render title, artist, playback state, and previous, play/pause, and next controls and verify the desktop widget updates after pause and next
- [x] 2.4 Show the unavailable state on the web build and verify the web widget says playback control needs the desktop app
- [x] 2.5 Keep the widget controls available in kiosk mode and verify kiosk still hides page switching, branding, and edit controls

## 3. Integration

- [x] 3.1 Verify edit mode can hide, show, and reorder the now-playing widget on classic and wallboard, and that the choice survives reload
- [x] 3.2 Verify classic zones, wallboard counts, filters, branding, and kiosk still work with the widget present
- [x] 3.3 Run `npm run check`, `npm run test:unit`, and `npm run test:rust` and verify all three succeed

## Workflow follow-up

- Archive the change after review.
- Repair the living dashboard spec before archiving later dashboard changes, if that spec is still missing its Purpose section.
