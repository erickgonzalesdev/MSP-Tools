# Tasks: BrightGauge-style MSP wallboard

## 1. Wall fit

- [x] 1.1 Detect wall-fit from the actual display and window, including scaled 4K CSS viewports, fullscreen, and kiosk
- [x] 1.2 Keep all four zones on one screen without page scrolling at 3840×2160, 2560×1440, and 1920×1080
- [x] 1.3 Keep laptop viewports page-scrollable, with no nested list scrollbars

## 2. Wall readability

- [x] 2.1 Increase wall-fit type for zone titles, KPI numbers, gauge values, and exception rows
- [x] 2.2 Color wall KPI numbers with ok / warn / critical tones
- [x] 2.3 Verify the larger type still fits the four-zone wall mosaic without clipping

## 3. Visualizations

- [x] 3.1 Rebuild each wall zone as a mosaic of KPI tiles, one primary visual, and a short named list
- [x] 3.2 Add a Network health donut and a bar of clients with the most offline or warning devices
- [x] 3.3 Add Tickets KPI tiles and a pressure mix from Halo aggregate counts, and keep named urgent tickets
- [x] 3.4 Label any ticket chart built from `recentTickets` as the current urgent slice
- [x] 3.5 Add Secure Score and MFA gauges and keep named worst tenants
- [x] 3.6 Add a renewal urgency visual and keep soonest renewal rows
- [x] 3.7 Show last-updated times when the snapshot provides them
- [x] 3.8 Show the same visuals on classic and wallboard

## 4. Integration

- [x] 4.1 Verify filters, branding, edit mode, kiosk, now-playing, and polling still work
- [x] 4.2 Verify wall-fit, type size, KPI color, and visuals at the scaled and native 4K viewports
- [x] 4.3 Run `npm run check` and `npm run test:unit` and verify both succeed

## Workflow follow-up

- Archive the change after review.
- Archive `fourk-msp-overview` and repair the living dashboard spec if those are still open.
