# Design: Workday polling schedule

## Context

See `proposal.md` for motivation. `noc.start()` polls immediately and then every 60 seconds unless `paused` is true. The header says "Polling every 60s" or "Polling paused". There is no schedule. Branding and layout already persist in the dashboard document.

## Goals / Non-Goals

**Goals:**

- Let the operator set start, end, days, and timezone in the app.
- Poll only inside that window.
- Keep the last snapshot visible outside the window.
- Resume automatically when the window opens again.

**Non-Goals:**

- Polling while the page is closed.
- Changing the 60-second interval.

## Decisions

- Store an optional `pollSchedule` on the dashboard document: `start`, `end`, `days`, and `timeZone`. `start` and `end` are `HH:MM`. `days` is a list of weekday numbers. A missing schedule means continuous polling.
- Evaluate the window in the saved timezone with `Intl`, not the browser's local zone alone. The settings panel defaults the timezone to the browser zone and lets the operator change it.
- A window that ends after midnight is allowed: if end is earlier than start, the window runs past midnight on the selected start day.
- Add a Schedule panel beside Branding. Use time inputs, day toggles, and a timezone field. Save through the dashboard store.
- `noc` reads the schedule on each timer tick. Inside the window, and when unpaused, it polls. Outside the window it skips the fetch and leaves the current zone state. The first load still fetches once so a board opened after hours has a snapshot to show.
- Header text uses the schedule: live until the end time, or outside hours until the next start.
- Refresh calls `pollAll()` even outside hours. Pause still blocks the automatic timer.
- The same schedule code runs in Tauri and in the web build. Both need the page to stay open.

Alternatives considered: hard-coding office hours, which the operator asked not to do; and clearing the zones after hours, which the operator rejected.

## Risks / Trade-offs

- [The wall PC sleeps or the tab is closed overnight] → Polling cannot resume until the page is open again. The header cannot fix a closed page.
- [A saved timezone is invalid] → Reject the save and keep the previous schedule.
- [End time equals start time] → Treat that as invalid and keep the previous schedule.

## Migration Plan

Existing documents without `pollSchedule` keep continuous polling. Rollback ignores the new field.

## Open Questions

- None. Default days can be Monday through Friday in the settings form, and the operator can change them before saving.
