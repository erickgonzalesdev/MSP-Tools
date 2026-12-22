# Tasks: Critical incident alert

## 1. Detect a new critical incident

- [x] 1.1 Add a seen-id set and a first-success baseline so the first successful security poll stores Huntress incident ids and raises no alert. Verify a unit test with an already-open critical incident produces no ping and no flash.
- [x] 1.2 After that baseline, raise one alert when a later poll returns a Huntress incident whose severity equals `critical` case-insensitively and whose id was not seen before. Verify a unit test covers a new id, a mixed-case severity, and a `high` severity that stays silent.
- [x] 1.3 Keep a failed Huntress poll from clearing the baseline, and do not ping again for a critical id that is still open. Verify unit tests cover a failed poll followed by the same critical incident, and a second poll that still includes an already-alerted id.
- [x] 1.4 If one poll returns two new critical incidents, raise one alert that names both. Verify a unit test asserts a single ping and both client names and summaries.

## 2. Show, sound, and mute the alert

- [x] 2.1 Play one short ping with the Web Audio API, arm playback from the header mute control, and keep the visual alert when audio is blocked. Verify a unit test covers muted playback and a rejected audio start, and both still leave the alert state set.
- [x] 2.2 Add a header mute control and save the mute choice on the dashboard document. Verify a unit test that mute survives reload, and that a muted new critical incident still sets the visual alert.
- [x] 2.3 Show a banner that names each client and incident for about 8 seconds, flash the page red for about 2 seconds, and use a static red banner when `prefers-reduced-motion` is set. Verify the banner is visible on both classic and wallboard, where the incident list is hidden, and that reduced motion skips the flash class.

## 3. Integration

- [x] 3.1 Verify a board reload with a critical incident already open stays silent, a later new critical incident pings once and names the client, and a new high incident does not ping or flash.
- [x] 3.2 Run `npm run check` and `npm run test:unit` and verify both succeed.

## Workflow follow-up

- Archive the change after review.
- Leave earlier unarchived dashboard changes in place unless a separate archive pass is requested.
