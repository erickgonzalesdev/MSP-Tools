# Design: Now playing widget

## Context

See `proposal.md` for motivation and `specs/dashboard-media/spec.md` for the behavior. Pages are a saved list of tiles in `localStorage`. Classic renders zone cards and wallboard renders KPI tiles. Neither tile kind can show media. The web build is static nginx, so it cannot talk to another process on the PC. The desktop app is Tauri 2, and Windows is the primary install target. Tauri currently exposes only file `read` and `write` commands.

## Goals / Non-Goals

**Goals:**

- Control the Spotify session on the same computer from the dashboard.
- Keep the widget on the existing page and edit model.
- Leave the static web deploy free of a local media helper.

**Non-Goals:**

- Spotify account login or the Spotify Web API.
- A shared office remote that controls Spotify on a different PC.
- Volume, seek, queue, search, or playlist browsing.

## Decisions

### Use the operating system media session

The desktop app reads and controls the local Spotify session through the OS media session: Windows System Media Transport Controls, and the equivalent local session API on other desktop builds when that API can see Spotify. The widget prefers a session whose app id identifies Spotify. This needs no Spotify client id, token, or Premium Web API access, and it controls the player on this PC, including the Spotify desktop app.

Alternative considered: Spotify Web API with OAuth. Rejected because it needs a login, talks to Spotify's cloud, and can target a different device than the office PC.

Alternative considered: simulate media keys. Rejected because media keys go to whichever app currently owns the system media session, which may be a browser rather than Spotify.

### Tauri commands, with a web fallback

Add Tauri commands that return the current Spotify snapshot and accept `previous`, `play`, `pause`, and `next`. The frontend polls the snapshot about once a second while the widget is visible. The web build detects that it is not running in Tauri and renders the unavailable state. No new local server is added to the nginx image.

Tauri-specific note: desktop and web do not share a media session. A browser pointed at the Portainer site cannot pause Spotify on the office PC. The office PC needs the desktop app for these controls.

### Add a media tile to the saved pages

Extend the tile model with kind `media`. Default classic and wallboard layouts include one now-playing tile. Existing saved documents that lack that tile receive it on load, so a browser that already saved a layout still gets the widget. Edit mode hides and reorders it with the other tiles. Kiosk keeps the widget and its buttons, and continues to hide page switching, branding, and edit controls.

Alternative considered: a fixed header control outside the page tiles. Rejected because the operator already hides and reorders tiles, and a fixed control could not be removed from a wallboard.

### Square controls and Geist text

The widget uses the existing square surfaces, shadcn buttons, and Geist text. Album art is optional in this slice. Title, artist, and playback state are enough to confirm the right session is being controlled.

## Risks / Trade-offs

- [Spotify has not published a media session yet] → Show that nothing is playing until Spotify has started a track. Do not launch Spotify.
- [Another app also publishes a media session] → Select the Spotify session and ignore the others.
- [A saved layout predates the widget] → Insert the default now-playing tile when a loaded page does not already contain one.
- [Linux or macOS session APIs differ from Windows] → Keep the same snapshot and command shape. If the desktop build cannot see a Spotify session, show the same empty or unavailable state used when Spotify is idle.
- [Web users expect the buttons to work] → Disable the controls and say that playback control needs the desktop app.

## Migration Plan

- First load after the change adds the now-playing tile to classic and wallboard.
- Rollback is reverting the app. The previous tile parser rejects an unknown tile kind, so a saved document that already contains the media tile falls back to the default layout. That fallback is acceptable.
- No server migration.

## Open Questions

- None. Album art, volume, and seek can wait for a later change.
