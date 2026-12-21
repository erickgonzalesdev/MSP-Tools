# Tasks: BrightGauge-style MSP wallboard

## 1. Wall fit

- [ ] 1.1 Detect wall-fit from the actual display and window, including scaled 4K CSS viewports, fullscreen, and kiosk
- [ ] 1.2 Keep all four zones on one screen without page scrolling at 3840×2160, 2560×1440, and 1920×1080
- [ ] 1.3 Keep laptop viewports page-scrollable, with no nested list scrollbars

## 2. Wall readability

- [ ] 2.1 Increase wall-fit type for zone titles, headline metrics, and exception rows
- [ ] 2.2 Verify the larger type still fits the four-zone wall layout without clipping

## 3. Visualizations

- [ ] 3.1 Add a Network health mix visual and keep affected-client context
- [ ] 3.2 Add a Tickets pressure mix visual and keep named urgent tickets
- [ ] 3.3 Add Secure Score and MFA gauges and keep named worst tenants
- [ ] 3.4 Add a renewal urgency visual and keep soonest renewal rows
- [ ] 3.5 Show the same visuals on classic and wallboard

## 4. Integration

- [ ] 4.1 Verify filters, branding, edit mode, kiosk, now-playing, and polling still work
- [ ] 4.2 Verify wall-fit, type size, and visuals at the scaled and native 4K viewports
- [ ] 4.3 Run `npm run check` and `npm run test:unit` and verify both succeed

## Workflow follow-up

- Archive the change after review.
- Archive `fourk-msp-overview` and repair the living dashboard spec if those are still open.
