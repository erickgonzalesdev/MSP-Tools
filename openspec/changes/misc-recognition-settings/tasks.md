# Tasks: Misc recognition screen and shared YAML settings

## 1. Make YAML the saved wall configuration

- [ ] 1.1 Define the YAML document for branding, schedule, mute, rotation, feed URLs, and the main and Misc pages. Parse a missing rotation block as off and 60 seconds, and parse missing feed URLs as empty. Verify a unit test that a minimal valid file loads those defaults.
- [ ] 1.2 Reject invalid YAML and invalid settings, including a zero or negative rotation interval, and keep the last valid configuration. Verify unit tests for a syntax error and for a bad interval.
- [ ] 1.3 On first start with no YAML, write the default wall, or migrate the old `altec-noc-dashboard` browser document once, then stop using `localStorage` as the saved wall. Verify unit tests for a fresh start and for a one-time migration that includes the new Misc page.
- [ ] 1.4 Store the logo as an image file beside the YAML and keep the 200 KB limit. Verify a unit test that an oversized logo is rejected and the previous logo stays in place.

## 2. Read and write the file on both targets

- [ ] 2.1 Add Windows app commands that read, write, and watch only the app config directory. Verify a Rust test that a write can be read back, and that the watch reports an external edit.
- [ ] 2.2 Add a Portainer config service that serves the dashboard and can get and put the YAML and logo, and mount the config directory in Docker Compose. Verify a request test that a valid put is returned by the next get, and that an invalid put leaves the previous file.
- [ ] 2.3 Point the Settings form, Edit mode, and the wall at that shared file on both targets. Verify that a form save changes the YAML, and that an external YAML edit updates the wall without a separate browser copy.

## 3. Add the Settings panel

- [ ] 3.1 Replace the Branding and Schedule header buttons with one Settings button, and move branding, schedule, rotation, and feed URLs into that panel. Keep Mute, Pause, Refresh, and Kiosk in the header. Verify the header no longer opens the old separate panels, and that a saved branding or schedule value is still present after reload.
- [ ] 3.2 Add a raw YAML editor in Settings that loads the current file and saves only valid YAML. Verify an invalid edit shows an error and does not change the wall, and a valid edit updates the form.
- [ ] 3.3 Hide Settings in kiosk mode. Verify kiosk still shows the current screen and does not show the Settings panel.

## 4. Add the Misc screen and rotation

- [ ] 4.1 Add the Misc page with technician and reviews tiles, using the same fitted wall layout as the main board. Verify both tiles are visible on the fitted Misc screen and the main board still shows the four zones.
- [ ] 4.2 Add a header button that switches between the main board and Misc. Verify the button changes screens and does not change screens when a review arrives.
- [ ] 4.3 When rotation is on, switch screens after the saved interval, and restart that timer after a manual switch. Verify a unit test for the default off state, a 60-second default, and a custom interval.
- [ ] 4.4 Let Edit mode hide and reorder Misc tiles and save that layout in the YAML. Verify a hidden Misc tile stays hidden after reload.

## 5. Show technician recognition

- [ ] 5.1 With no closed-today URL, show that the technician feed is not connected and do not invent counts. Verify the Misc widget shows that state.
- [ ] 5.2 Poll a configured closed-today feed with the board timezone, and list each technician with tickets closed today and tickets closed by the resolution due time. Verify a unit test that parses the feed and renders those two counts per technician.
- [ ] 5.3 Use the saved schedule timezone for "today" when a schedule exists, and otherwise the browser timezone. Verify a unit test for both cases.

## 6. Show reviews and celebrate a new one

- [ ] 6.1 With no reviews URL, show that the reviews feed is not connected and do not show sample reviews. With a connected empty feed, say there are no reviews yet. Verify both states.
- [ ] 6.2 Parse review id, author, stars, text, and created time, and show the reviews on Misc. Verify a unit test for a feed with one review.
- [ ] 6.3 Keep the first successful reviews poll silent, then celebrate a later new review id for about 6 seconds on the screen already showing. Verify unit tests for the silent baseline, a new id, and a review id that does not celebrate twice.
- [ ] 6.4 If the critical incident banner is visible, hold the review celebration until that banner finishes. Verify a unit test that the celebration does not start while the banner is showing and does start after it clears.
- [ ] 6.5 When the display prefers reduced motion, skip confetti and still show the review notice for the same short time. Verify a unit test or wall check that reduced motion does not play the confetti animation.

## 7. Integration

- [ ] 7.1 Verify the main board still polls the existing Workers, the header can open Misc, Settings and the YAML file stay in sync, and a missing feed URL shows the not-connected state.
- [ ] 7.2 Run `npm run check`, `npm run test:unit`, and `npm run test:rust` and verify they succeed.
- [ ] 7.3 Verify `docker compose up -d --build` serves the dashboard and that a Settings save is still present after reload.

## Workflow follow-up

- Archive the change after review.
- Leave earlier unarchived dashboard changes in place unless a separate archive pass is requested.
