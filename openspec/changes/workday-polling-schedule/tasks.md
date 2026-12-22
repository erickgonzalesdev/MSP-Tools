# Tasks: Workday polling schedule

## 1. Save the workday window

- [ ] 1.1 Add an optional `pollSchedule` with start, end, days, and timezone to the dashboard document, and parse a missing schedule as continuous polling. Verify a unit test that an older document without a schedule still loads.
- [ ] 1.2 Reject an invalid timezone, an invalid time, or an end time equal to the start time, and keep the previous schedule. Verify unit tests for each rejection and for a window that ends after midnight.
- [ ] 1.3 Include the saved schedule in Export JSON and Import JSON. Verify a unit test that start, end, days, and timezone round-trip.
- [ ] 1.4 Add a Schedule panel for start time, end time, weekday toggles, and timezone, defaulting the form to Monday through Friday and the browser timezone. Verify a saved window is still present after reload.

## 2. Poll only inside the window

- [ ] 2.1 Evaluate the saved window in the saved timezone, including a window that crosses midnight. Verify unit tests for inside, outside, an unselected day, and the overnight window.
- [ ] 2.2 With no saved schedule, keep polling every 60 seconds unless paused. Verify a unit test that the timer still requests zone data when no schedule is saved.
- [ ] 2.3 With a saved schedule, poll every 60 seconds only inside the window, skip automatic fetches outside it, and keep the last snapshot. Fetch once on first load so a board opened after hours still has a snapshot. Verify unit tests for those three cases.
- [ ] 2.4 Resume polling when the next window starts if the page is still open and polling is not paused. Verify a unit test that a tick after the start time requests zone data again.
- [ ] 2.5 Let Refresh fetch once outside hours, and keep Pause from starting the automatic timer. Verify unit tests for Refresh outside the window and for Pause inside the window.

## 3. Header status

- [ ] 3.1 Show live, paused, or outside hours in the header, and show when polling next starts or stops. Verify the outside-hours header names the next start time.

## 4. Integration

- [ ] 4.1 Verify a board with no schedule still polls, a saved workday stops automatic requests after hours without blanking the zones, and Refresh still updates the snapshot.
- [ ] 4.2 Run `npm run check` and `npm run test:unit` and verify both succeed.

## Workflow follow-up

- Archive the change after review.
- Leave earlier unarchived dashboard changes in place unless a separate archive pass is requested.
