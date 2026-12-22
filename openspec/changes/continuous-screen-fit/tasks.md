# Tasks: Continuous screen fit

## 1. Measure the current window

- [x] 1.1 Replace the wall-fit, short, tight, and roomy cutoffs with a fitted layout whenever edit mode is off and the branding panel is closed. Verify a unit test that a laptop window and a scaled 4K window both select the fitted layout, and that edit mode does not.
- [x] 1.2 Derive type scale and row counts from the current window height, and clamp headline KPI type to a readable minimum. Verify unit tests for a short laptop height and a tall wall height.

## 2. Fit the four zones

- [x] 2.1 Show Network, Tickets & SLA, Security, and Business together on classic and wallboard without page scrolling. Verify laptop, 1920×1080, and scaled 4K windows each show all four zones with no page scroll.
- [x] 2.2 When the window is too short, hide secondary rows before the named exceptions, and keep each zone's headline KPI numbers visible. Verify a short window still shows the ticket KPI numbers and the named urgent ticket.
- [x] 2.3 On a very small window, keep the headline numbers and one named exception even if charts are hidden. Verify a narrow window still shows those items and does not turn the page into a long scrolling board.
- [x] 2.4 Leave edit mode and the open branding panel on the normal page flow. Verify the tile editor remains usable when that page scrolls.

## 3. Integration

- [x] 3.1 Verify filters, branding, kiosk, now-playing, and polling still work on the fitted layout.
- [x] 3.2 Replace tests that assume the old wall-fit cutoffs, then run `npm run check` and `npm run test:unit` and verify both succeed.

## Workflow follow-up

- Archive the change after review.
- Leave the unarchived wall-fit and viewport deltas in place unless a separate archive pass is requested.
