# Design: Continuous screen fit

## Context

See `proposal.md` for motivation. `isWallFit` locks a 2×2 board only for certain windows. `NocDashboard.svelte` then sets `short`, `tight`, and `roomy` from fixed heights. Laptop windows use a scrolling two-column page. The wall components already hide notes and drop rows in the shorter modes.

## Goals / Non-Goals

**Goals:**

- Fit the four zones and headline numbers to the current window on every screen size.
- Scale type and row counts from the measured window instead of fixed mode cutoffs.
- Keep a readable minimum type size.

**Non-Goals:**

- Fitting edit mode or the branding panel onto one screen.
- Changing the four zones.

## Decisions

- Replace the wall-fit lock with a fitted layout whenever the operator is not editing and the branding panel is closed. Classic and wallboard both use it.
- Measure `innerWidth` and `innerHeight` on resize. Derive a scale from the window height, clamped between a laptop minimum and a wall maximum. Apply that scale to KPI numbers, zone titles, and list rows.
- Choose row counts from the remaining zone height after the header and KPI row. Prefer the named exception, then the primary chart, then extra rows.
- Keep the 2×2 grid and `h-dvh` overflow hidden. The page does not scroll in the fitted layout.
- Very small windows, such as a narrow phone, still use the fitted grid. If two columns cannot hold the KPI labels, the zone grid may stack, but the page still avoids a long scrolling board by keeping only headline numbers and one named exception.
- Edit mode and branding stay on the current scrolling flow so those controls remain usable.
- Tauri and the web build use the same window measurements.

Alternatives considered: CSS `transform: scale()` on the whole page, which fits any size but blurs text and shrinks buttons; and keeping the current breakpoints, which is what leaves laptop windows scrolling and mid-size windows jumping.

## Risks / Trade-offs

- [A continuous scale still clips a zone] → After layout, the row-count step hides secondary rows until the zone content fits. Verify laptop, 1080p, and 4K windows.
- [Stacked phone layout hides too much] → Keep KPI numbers and one named exception visible even when charts are hidden.
- [Existing wall-fit tests assume the old cutoffs] → Replace those tests with fitted-layout checks at laptop, 1080p, and 4K sizes.

## Migration Plan

Ship with the next frontend build. No stored data changes. Rollback restores the previous breakpoint layout.

## Open Questions

- None that change the spec. The minimum KPI size can be set during implementation to the smallest size that stays readable on the laptop check.
