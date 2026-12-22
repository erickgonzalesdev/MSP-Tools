# Design: BrightGauge-style MSP wallboard

## Context

See `proposal.md` for motivation. After `fourk-msp-overview`, classic and wallboard render four zone cards with stats and capped lists. The no-scroll 2×2 layout turns on only when `innerWidth >= 3840` and `innerHeight >= 2160`. A 4K panel at 150% Windows scaling reports about 2560×1440 CSS pixels; at 200% it reports about 1920×1080. Browser chrome and a non-kiosk window shrink that further. In those cases the board uses the laptop two-column flow, so the first screen shows Network and Tickets and hides Security and Business. Zone numbers are `text-xl`, labels `text-xs`, and rows `text-sm`. There is no chart library and no gauge component.

The inspiration boards are glanceable mosaics:

- A top row of KPI tiles, each with a label and a very large number. Alert values are red, healthy values green, and the rest white.
- Semi-circle gauges for rates against a 0–100 scale.
- Donuts for status or company mix, with a total in the center and a labeled legend.
- Vertical bars for category or person breakdowns.
- A short ranked table for the people or clients that need attention.
- A last-updated stamp on each widget.
- The whole mosaic fills the screen.

This design uses that pattern with the live snapshot already on the page, and keeps the current square Geist appearance.

## Goals / Non-Goals

**Goals:**

- Show all four zones on the operator's actual 4K or wall display without page scrolling.
- Make KPI numbers, gauge values, and exception rows readable from across a room.
- Present each zone as a BrightGauge-style mosaic of KPI tiles, gauges or mix charts, and a short named list.

**Non-Goals:**

- A BrightGauge clone with custom gauge authoring or rounded BrightGauge chrome.
- Historical trend lines that need stored snapshots, including opened-versus-closed over 14 days.
- Metrics the Workers do not currently return, such as CSAT, billed MRR, Azure cost, or activity points.

## Decisions

### Fit the available display, not only 3840×2160 CSS pixels

Detect a wall-fit layout from the viewport the page actually has, plus the screen size when that is larger. If the screen is 4K-class (`screen.width >= 3840` or the window is fullscreen/kiosk on a large display) or the CSS viewport is at least a large desktop size such as 1920×1080, use the single-screen four-zone board. Scale the board to the available width and height so all four zones remain visible.

Kiosk and the Fullscreen API stay the preferred wall path. A maximized window on a scaled 4K panel still gets the four-zone fit.

Alternative considered: keep the exact 3840×2160 CSS check and tell the operator to set scaling to 100%. Rejected because the request is that this 4K screen shows the whole dashboard, and scaled CSS viewports are the normal Windows case.

Alternative considered: always use the laptop scrolling layout. Rejected because the first screen still shows only half the board.

### Wall mosaic, not four list cards

On the wall-fit layout, replace the list-heavy zone card with a mosaic:

- KPI tiles with a short label and a very large tone-colored number.
- One primary visual per zone: a donut, gauge pair, or urgency comparison.
- One supporting bar when the snapshot has a ranked category, such as clients with offline devices or lowest Secure Score tenants.
- A short named exception list.

Classic on a wall-fit display uses the same mosaic and keeps filters. Laptop layouts may stack the same widgets and scroll the page. Now-playing stays a thin strip.

Suggested wall arrangement, adjustable during apply as long as all four zones stay on one screen:

- Network and Tickets share the upper half, with KPI tiles plus one mix visual and a short list.
- Security and Business share the lower half, with gauges or urgency visuals plus named exceptions.

Alternative considered: keep the current four cards and only enlarge the numbers. Rejected because the inspiration boards are mosaics of KPI tiles and charts, and the request asks for visualizations.

### Wall type scale

On the wall-fit layout, raise type relative to the current laptop sizes:

- Zone titles and KPI labels large enough to read from standing distance.
- KPI numbers substantially larger than `text-xl`, closer to the inspiration tiles where the number is the widget.
- Gauge centers, chart labels, and exception rows larger than the current laptop sizes.

Laptop layouts may keep denser type. The wall layout should not shrink type to cram more list rows. Surfaces stay square, and text stays Geist.

Alternative considered: CSS zoom on the whole page. Rejected because zoom also enlarges chrome and can reintroduce scroll or clipping.

Alternative considered: copy the inspiration's rounded dark cards. Rejected because the current appearance change requires square corners and Geist.

### SVG gauges and mix charts, no new chart dependency unless needed

Draw the first visuals with inline SVG or CSS:

- Network: KPI tiles for online, offline, and warning; a donut of that mix; a bar of clients with the most offline or warning devices.
- Tickets: KPI tiles from Halo aggregate counts (`open`, `overdue`, `unassigned`, `waitingOnUs`, `waitingOnClient`, `onHold`); a mix of those pressure counts; a short urgent-ticket list. A status or owner bar may use `recentTickets`, and the widget must say that list is the current urgent slice, not every open ticket.
- Security: Secure Score and MFA gauges using the existing 50/70 and 70 thresholds; incident and access KPI tiles; bars of the lowest-score and lowest-MFA tenants.
- Business: KPI tiles for companies, licenses, renewals within 45 days, and renewals within 14 days; a comparison of those two renewal windows; the soonest named renewals with days remaining.

Each visual keeps a short named exception list. Colors stay the existing ok / warn / critical tones. A last-updated stamp appears when the snapshot has `updated`.

A chart library is allowed only if SVG gauges become harder to maintain. Prefer no new dependency for this slice.

Alternative considered: chart every open Halo ticket by status or owner. Rejected because the current `/status` payload returns aggregate counts plus a short `recentTickets` slice, not the full open set.

Alternative considered: keep lists only and enlarge the numbers. Rejected because the request asks for visualizations and a BrightGauge-like board.

### Wallboard is the main general MSP dashboard

Treat wallboard as the default wall view and give classic the same four-zone mosaic when wall-fit is active. Classic keeps filters. Both pages show the same zone visuals and exception context.

### Verification viewports

Apply must verify at least:

- 3840×2160 CSS viewport
- 2560×1440 CSS viewport, representing 4K at 150% scaling
- 1920×1080 CSS viewport, representing 4K at 200% scaling or a 1080p wall
- One smaller laptop viewport where page scroll remains allowed

On the first three, all four zones stay visible without page scrolling, KPI numbers are larger than the current laptop sizes, and each zone shows its visual.

## Risks / Trade-offs

- [Larger type plus charts reduces list rows] → Keep a short named exception list; remaining-count notes stay.
- [Scaled 4K viewports vary by browser chrome] → Fit to the available window, and use kiosk/fullscreen for the wall.
- [Halo recent tickets are a slice] → KPI tiles and the pressure mix use aggregate counts; any chart built from the slice is labeled as the urgent slice.
- [SVG gauges can look crude] → Keep them square, high-contrast, and labeled with the same thresholds the stats already use.
- [fourk-msp-overview is not archived yet] → This change builds on that board and updates the viewport and context behavior it introduced.

## Migration Plan

- First load after the change uses wall-fit on large or 4K-class displays and shows the KPI and chart mosaic on both pages.
- Saved branding and tile visibility stay. No document version bump unless a new tile kind is required.
- Rollback is reverting the frontend change.

## Open Questions

- None that block apply. Exact wall type sizes and the mosaic grid can be chosen during implementation as long as the fit, readability, and visualization requirements hold.
