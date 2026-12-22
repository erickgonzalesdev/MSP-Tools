# Design: Critical incident alert

## Context

See `proposal.md` for motivation. Security polling already parses Huntress incident reports into id, client, summary, and severity. The board treats `critical` and `high` as the red Critical / high count. The wall layout hides the incident list. Polling runs every 60 seconds. The original HTML listed incident severity and did not ping or flash.

## Goals / Non-Goals

**Goals:**

- Detect a newly seen Huntress incident whose severity is exactly `critical`.
- Ping once, flash briefly, and name the client and incident on classic and wallboard.
- Keep mute, blocked audio, and reduced motion from breaking the board.

**Non-Goals:**

- Alerting on high severity or on standing KPI counts.
- Persisting seen incident ids across reloads. A reload starts a new silent baseline.

## Decisions

- Compare incident ids after each successful security poll. The first successful poll only stores the baseline. A failed Huntress poll does not clear that baseline, so a later recovery does not treat old incidents as new.
- Match severity case-insensitively and only when it equals `critical`. High stays red in the KPI and stays silent.
- Play the ping with the Web Audio API after a short tone, rather than shipping an audio file. Browsers block audio until a user gesture, so the mute button and the existing header clicks arm playback. Tauri uses the same web path.
- Show a fixed alert banner with the client and summary for about 8 seconds, and flash the page background red for about 2 seconds. The banner stays readable after the flash ends.
- Store mute in the dashboard document so a wall keeps the operator's choice after reload.
- If `prefers-reduced-motion` is set, skip the flash and show only the static banner.

Alternatives considered: pinging whenever the critical count rises, which would miss a replacement incident if one closes as another opens; alerting on high severity, which the office said should stay rare; and a looping alarm, which is too loud for a standing wall.

## Risks / Trade-offs

- [A critical incident that opens and closes between polls is never seen] → Accept the 60-second poll. This change does not add a faster incident poll.
- [Audio stays blocked until someone clicks the page] → The flash and banner still appear. The header mute control is the arming click.
- [Reload during an open critical incident stays silent] → This matches the requested behavior. The incident remains visible in the security count.

## Migration Plan

Ship with the next frontend build. No stored data migration. Rollback is the previous build, which has no alert state.

## Open Questions

- None that change the spec. The 8-second banner and 2-second flash can be tuned during implementation if the wall test shows they are too short.
