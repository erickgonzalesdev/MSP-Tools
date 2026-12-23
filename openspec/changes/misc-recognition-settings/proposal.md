# Proposal: Misc recognition screen and shared YAML settings

## Why

The main board is the operations wall. The office also wants a place to recognize technicians, show new Google reviews, and keep wall settings in one file that both the Settings panel and a person editing the file can change. Those widgets do not belong on the four-zone operations board, and the current Branding and Schedule panels are separate header controls with browser-only storage.

## What Changes

- Add a Misc screen that uses the same fitted wall layout as the main board.
- Add a header button that switches between the main board and Misc. A new review does not change the screen that is already showing.
- Add rotation settings, including an on/off choice and an interval the operator can set. Rotation starts off. The default interval is 60 seconds.
- On Misc, list each technician with tickets closed today and how many of those closed by the resolution due time.
- Read those counts from a configurable Halo closed-today feed. Until that feed URL is set, the technician widget says the feed is not connected.
- On Misc, show the Google reviews feed. Until a reviews URL is set, the reviews widget says the feed is not connected. Do not show sample reviews.
- When a new review arrives after the first successful reviews poll, celebrate on the current screen for about 6 seconds. If a critical incident alert is showing, hold the celebration until that alert display finishes.
- Replace the separate Branding and Schedule header buttons with one Settings panel. Move branding, schedule, rotation, feed URLs, and the other wall settings into that panel.
- Store the wall configuration in `dashboard.yaml`. The Settings form, a raw YAML editor in that panel, and an edit of the file all update the same configuration.
- Let the Windows app read and write that file directly. Add a small config service to the Portainer web deploy so the browser can read and save the same file.
- Keep Edit mode, and write widget visibility and order changes into the same YAML file.

## Capabilities

### New Capabilities

- `dashboard-misc-screen`: A fitted Misc wall, a header switch, and optional timed rotation between the main board and Misc.
- `dashboard-recognition`: Per-technician closed-today and resolution-SLA counts from a configurable Halo feed.
- `dashboard-reviews`: A reviews feed that can be connected later, plus a short celebration when a new review arrives.
- `dashboard-config`: One Settings panel and one `dashboard.yaml` file that stay in sync on the Windows app and the Portainer web deploy.

### Modified Capabilities

- None. The living `dashboard` spec still lacks a Purpose section, and earlier wall changes have not been archived into living specs. This change adds its own capabilities rather than editing that incomplete living file.

## Impact

- Frontend: header controls, a Misc screen, technician and reviews widgets, review celebration, a Settings panel with a YAML editor, and document parsing for the second screen and the new settings.
- Desktop: scoped read, write, and watch of `dashboard.yaml` and the logo file beside it.
- Web: replace the write-less static deploy with a small config service, and mount `dashboard.yaml` through Docker Compose.
- Data: new optional feeds for closed-today counts and reviews. The existing Worker `/status` endpoints stay as they are. Building those feeds, including Google Business Profile access, is outside this repo.
- Out of scope: live Google credentials in the dashboard, sample reviews, switching screens when a review arrives, response-SLA counts, team-only totals, putting recognition or reviews on the main operations board, and changing the 60-second Worker poll interval.
