# Design: Misc recognition screen and shared YAML settings

## Context

See `proposal.md` for motivation. The app is one fitted main board. Branding, schedule, mute, and tile layout are saved in `localStorage` under `altec-noc-dashboard`, and Branding can export or import that document as JSON. The header has separate Branding and Schedule buttons. Halo `/status` returns open-ticket counts and recent tickets. It does not return closed-today or resolution-SLA results. No current Worker returns Google reviews. The Windows app can read and write files. The Portainer image is static nginx, so a browser cannot save a file on that server. Critical incident alerts already show a banner for about 8 seconds.

## Goals / Non-Goals

**Goals:**

- Keep the main board as the operations wall and add a matching Misc screen.
- Show per-technician closed-today and resolution-SLA counts, and a reviews feed that can be connected later.
- Celebrate a new review without leaving the current screen, and wait if a critical alert is showing.
- Make the Settings panel, the YAML editor, and `dashboard.yaml` one configuration on both targets.

**Non-Goals:**

- Calling Google from the dashboard.
- Implementing the Halo closed-today Worker or the reviews Worker in this repo.
- Keeping `localStorage` as a second saved copy of the wall.

## Decisions

### Two screens, one fitted layout

Keep page id `main` for the operations board. Add page id `misc` with two default tiles: technician recognition and Google reviews. Both screens use the existing screen-fit measurement so the widgets fill the wall. Edit mode can hide and reorder Misc tiles the same way it does on the main board. Now playing stays on the main board.

A header button switches screens and is labeled with the screen that is not showing. Kiosk hides Settings and Edit, and keeps the screen switch and rotation.

Alternatives considered: adding the new widgets to the main board, which the office rejected because the operations wall is already full; and switching to Misc when a review arrives, which the office rejected.

### Rotation is a saved setting

Store `rotationEnabled` and `rotationSeconds` in the YAML. Defaults are off and 60 seconds. When rotation is on, the wall switches screens after that many seconds. A manual switch shows the chosen screen and restarts the timer. Reject a missing, zero, or negative interval and keep the last valid settings.

"Today" for closed tickets uses the saved schedule timezone when a schedule exists, and otherwise the browser timezone.

### Feeds are URLs in the config

Add `feeds.closedToday` and `feeds.reviews`. An empty URL means that widget is not connected. The dashboard polls a set URL on the existing 60-second cycle and does not invent counts or reviews.

Closed-today feed, requested with the board timezone:

```json
{
	"date": "2026-12-23",
	"timeZone": "America/Chicago",
	"technicians": [{ "name": "Alex", "closedToday": 4, "closedWithinSla": 3 }]
}
```

`closedWithinSla` counts tickets closed by the resolution due time. The Halo Worker owns that calculation. This repo only displays the feed.

Reviews feed:

```json
{
	"reviews": [
		{
			"id": "review-1",
			"author": "Jordan",
			"stars": 5,
			"text": "Fast and clear.",
			"created": "2026-12-23T17:04:00Z"
		}
	]
}
```

A connected feed with an empty list says there are no reviews yet.

### Review celebration follows the critical-alert baseline

The first successful reviews poll stores review ids and stays quiet. A later new id shows the review and celebrates for about 6 seconds on the screen already showing. Several new reviews in one poll produce one celebration that names them. A review id celebrates once.

If the critical incident banner is visible, queue the celebration and start it when that banner finishes. The Huntress incident can stay open. The wait is for the alert display, not for the incident to close.

When the display prefers reduced motion, skip confetti and still show the review notice for the same short time. Review celebration does not use the critical-alert ping.

### YAML is the only saved wall configuration

`dashboard.yaml` holds branding, schedule, mute, rotation, feed URLs, and both pages. The logo is an image file beside the YAML, and the YAML stores that file name. The Settings panel uploads the logo, writes the image, and updates the YAML.

The Settings panel has sections for branding, schedule, screens and rotation, feeds, and a raw YAML editor. Saving the form writes YAML. Saving valid YAML updates the form and the wall. Invalid YAML is rejected, the wall keeps the last valid configuration, and the panel shows the error.

On first start, if `dashboard.yaml` is missing and the browser still has the old `altec-noc-dashboard` document, write that document into YAML once and then stop reading `localStorage` as the saved wall. JSON export and import are replaced by the YAML file and the YAML editor.

### Each target writes the same file

The Windows app stores `dashboard.yaml` in the app config directory. Add Tauri commands that read, write, and watch only that config directory. Do not use the template file commands, which accept any path.

The Portainer deploy adds a small config service in front of the built app. It serves the dashboard, `GET` and `PUT` the YAML, and `GET` and `PUT` the logo. Docker Compose mounts a host directory containing `dashboard.yaml`. The browser polls the config service so an edit on disk appears on the wall. A `PUT` validates before replacing the file.

Alternatives considered: Docker Compose environment variables, which cannot hold the nested wall config and do not apply to the Windows app; and leaving the web app on nginx with download-only export, which would disconnect the Settings panel from the file.

## Risks / Trade-offs

- [The Halo closed-today feed or the reviews feed is not deployed yet] → Ship the widgets in the not-connected state. The wall stays usable.
- [Two browsers save Settings at the same time] → Last valid write wins. The next config poll shows that write.
- [A hand-edited YAML file is invalid] → Reject it and keep the last valid wall.
- [The old localStorage board exists on only one browser] → The first start on that browser writes YAML once. Other browsers then read the file.
- [Config service is a new write path on the office network] → Keep it on the same Portainer host and port as the dashboard. This change does not add a separate public admin site.

## Migration Plan

- First load with no YAML and a saved browser document writes that document into YAML, adding the Misc page and the default rotation and feed settings.
- First load with neither YAML nor a browser document writes the default main board, Misc screen, and settings.
- Rollback is the previous build, which still reads `localStorage`. The YAML file can stay on disk unused.

## Open Questions

- None that change the spec. The 6-second celebration can be tuned during the wall check if it is too short or too long.
