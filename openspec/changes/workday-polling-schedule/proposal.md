# Proposal: Workday polling schedule

## Why

The dashboard polls every Cloudflare Worker every 60 seconds, all day, until someone presses Pause. The office wants live polling only during the workday, and the hours need to be set in the app rather than fixed in code.

## What Changes

- Add a settings control for workday start time, end time, days of the week, and timezone.
- Save that schedule with the dashboard document so Export JSON and Import JSON carry it.
- When no schedule is saved, keep the current behavior: poll every 60 seconds with no off hours.
- Inside the saved window, poll every 60 seconds as the board does now.
- Outside the window, stop requesting Worker data and keep the last snapshot on screen.
- Show in the header whether polling is live, paused, or outside hours, and when the next change happens.
- Resume polling automatically when the next workday window starts, if the page is still open.
- Keep manual Pause and Refresh available. Refresh may fetch once even outside hours.

## Capabilities

### New Capabilities

- `dashboard-poll-schedule`: Operators set the workday window in the app, and the board polls only during that window while the last snapshot stays visible outside it.

### Modified Capabilities

- None. The living `dashboard` spec still lacks a Purpose section. Scheduled polling is added as its own capability rather than editing that incomplete living file.

## Impact

- Frontend: `noc.svelte.ts` poll timer, header status text, a schedule settings panel, dashboard document types, and localStorage parse and export.
- Data: the same Worker endpoints. Off hours simply skip the requests.
- Out of scope: a server-side scheduler, polling while the page is closed, changing the 60-second interval, and blanking the zones after hours.
