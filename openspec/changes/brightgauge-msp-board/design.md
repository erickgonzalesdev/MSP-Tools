# Design: BrightGauge-style MSP wallboard

## Context

See `proposal.md` for motivation. After `fourk-msp-overview`, classic and wallboard render four zone cards with stats and capped lists. The no-scroll 2×2 layout turns on only when `innerWidth >= 3840` and `innerHeight >= 2160`. A 4K panel at 150% Windows scaling reports about 2560×1440 CSS pixels; at 200% it reports about 1920×1080. Browser chrome and a non-kiosk window shrink that further. In those cases the board uses the laptop two-column flow, so the first screen shows Network and Tickets and hides Security and Business. Zone numbers are `text-xl`, labels `text-xs`, and rows `text-sm`. There is no chart library and no gauge component.

BrightGauge-style MSP boards are glanceable: large gauges, color thresholds, a few charts, and a short action list. This design uses that pattern with the live snapshot already on the page.

## Goals / Non-Goals

**Goals:**

- Show all four zones on the operator's actual 4K or wall display without page scrolling.
- Make headline numbers, labels, and exception rows readable from across a room.
- Add gauges and mix charts so each zone can be read as a visual status, not only as a list.

**Non-Goals:**

- A BrightGauge clone with custom gauge authoring.
- Historical trend lines that need stored snapshots.
- Metrics the Workers do not currently return, such as CSAT or billed hours.

## Decisions

### Fit the available display, not only 3840×2160 CSS pixels

Detect a wall-fit layout from the viewport the page actually has, plus the screen size when that is larger. If the screen is 4K-class (`screen.width >= 3840` or the window is fullscreen/kiosk on a large display) or the CSS viewport is at least a large desktop size such as 1920×1080, use the single-screen four-zone board. Scale the board to the available width and height so all four zones remain visible.

Kiosk and the Fullscreen API stay the preferred wall path. A maximized window on a scaled 4K panel still gets the four-zone fit.

Alternative considered: keep the exact 3840×2160 CSS check and tell the operator to set scaling to 100%. Rejected because the request is that this 4K screen shows the whole dashboard, and scaled CSS viewports are the normal Windows case.

Alternative considered: always use the laptop scrolling layout. Rejected because the first screen still shows only half the board.

### Wall type scale

On the wall-fit layout, raise type relative to the current laptop sizes:

- Zone titles and section labels large enough to read from standing distance.
- Headline metrics substantially larger than `text-xl`.
- Exception rows larger than `text-sm`.

Laptop layouts may keep denser type. The wall layout should not shrink type to cram more list rows.

Alternative considered: CSS zoom on the whole page. Rejected because zoom also enlarges chrome and can reintroduce scroll or clipping.

### SVG gauges and mix charts, no new chart dependency unless needed

Draw the first visuals with inline SVG or CSS:

- Network: donut or stacked bar of online / offline / warning, plus a short bar of clients with the most offline devices.
- Tickets: mix of overdue, unassigned, waiting on us, waiting on client, and on hold against open work.
- Security: Secure Score and MFA gauges using the existing 50/70 and 70 thresholds, plus a short bar of the lowest-score tenants.
- Business: renewals within 14 days versus 45 days, plus a short bar of the soonest renewals.

Each zone keeps a short named exception list under the visual. Colors stay the existing ok / warn / critical tones.

A chart library is allowed only if SVG gauges become harder to maintain. Prefer no new dependency for this slice.

Alternative considered: keep lists only and enlarge the numbers. Rejected because the request asks for visualizations and a BrightGauge-like board.

### Wallboard is the main general MSP dashboard

Treat wallboard as the default wall view and give classic the same four-zone wall layout when wall-fit is active. Classic keeps filters. Both pages show the same zone visuals and exception context. Now-playing stays a thin strip.

### Verification viewports

Apply must verify at least:

- 3840×2160 CSS viewport
- 2560×1440 CSS viewport, representing 4K at 150% scaling
- 1920×1080 CSS viewport, representing 4K at 200% scaling or a 1080p wall
- One smaller laptop viewport where page scroll remains allowed

On the first three, all four zones stay visible without page scrolling, and type is larger than the current laptop sizes.

## Risks / Trade-offs

- [Larger type plus charts reduces list rows] → Keep a short named exception list; remaining-count notes stay.
- [Scaled 4K viewports vary by browser chrome] → Fit to the available window, and use kiosk/fullscreen for the wall.
- [SVG gauges can look crude] → Keep them square, high-contrast, and labeled with the same thresholds the stats already use.
- [fourk-msp-overview is not archived yet] → This change builds on that board and updates the viewport and context behavior it introduced.

## Migration Plan

- First load after the change uses wall-fit on large or 4K-class displays and shows gauges on both pages.
- Saved branding and tile visibility stay. No document version bump unless a new tile kind is required.
- Rollback is reverting the frontend change.

## Open Questions

- None that block apply. Exact wall type sizes can be chosen during implementation as long as the fit, readability, and visualization requirements hold.
