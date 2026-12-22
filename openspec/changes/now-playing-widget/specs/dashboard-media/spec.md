# Dashboard media

## Purpose

Lets an operator see and control the Spotify session playing on the same computer as the dashboard, without switching to the Spotify window.

## ADDED Requirements

### Requirement: Now playing display

The dashboard SHALL show a now-playing widget with the current Spotify track title, artist, and whether playback is playing or paused, when that Spotify session is available on the same computer.

#### Scenario: Track is playing

- **WHEN** Spotify on the same computer is playing a track and the operator views a page that includes the now-playing widget
- **THEN** the widget shows that track title, artist, and a playing state

#### Scenario: Spotify is not playing

- **WHEN** Spotify on the same computer has no current track
- **THEN** the widget says that nothing is playing and does not start Spotify

### Requirement: Playback controls

The now-playing widget SHALL provide previous, play/pause, and next controls for the local Spotify session.

#### Scenario: Pause the current track

- **WHEN** Spotify is playing and the operator activates play/pause
- **THEN** Spotify pauses and the widget shows the paused state

#### Scenario: Skip to the next track

- **WHEN** Spotify has a current session and the operator activates next
- **THEN** Spotify moves to the next track and the widget updates to that track

#### Scenario: Return to the previous track

- **WHEN** Spotify has a current session and the operator activates previous
- **THEN** Spotify moves to the previous track and the widget updates to that track

### Requirement: Widget placement

The dashboard SHALL include the now-playing widget on the classic page and the wallboard. Edit mode SHALL be able to hide, show, and reorder that widget with the other tiles on the current page. The widget SHALL remain usable in kiosk mode.

#### Scenario: Widget on both pages

- **WHEN** the dashboard loads with the default layout
- **THEN** the classic page and the wallboard both show the now-playing widget

#### Scenario: Hide the widget

- **WHEN** the operator hides the now-playing widget in edit mode and returns to view mode
- **THEN** that page no longer shows the widget

#### Scenario: Controls stay available in kiosk

- **WHEN** the operator enters kiosk mode on a page that shows the now-playing widget
- **THEN** the previous, play/pause, and next controls remain available

### Requirement: Desktop and web targets

The desktop app SHALL control Spotify on the computer running that app. The static web build SHALL show the now-playing widget and SHALL state that playback control needs the desktop app.

#### Scenario: Desktop app controls local Spotify

- **WHEN** the desktop app is open on a computer where Spotify is playing
- **THEN** the widget shows that local session and its controls affect that session

#### Scenario: Web build cannot control the PC player

- **WHEN** the operator opens the static web build
- **THEN** the now-playing widget states that playback control needs the desktop app and does not change playback on the computer
