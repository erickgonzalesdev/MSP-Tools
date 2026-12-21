# Proposal: BrightGauge-style MSP wallboard

## Why

The current board still fails as a main office MSP dashboard. On a real 4K screen it often shows only Network and Tickets, because the 2×2 fit lock waits for a 3840×2160 CSS viewport. Windows scaling, browser chrome, and a non-fullscreen window commonly report a smaller CSS size, so Security and Business drop below the fold. Type is sized for a laptop (`text-xs` labels, `text-xl` numbers, `text-sm` rows), which is hard to read from across a room. The board also has no gauges or charts, so it still reads as lists of values rather than a BrightGauge-style operations wall.

The inspiration boards are a dense mosaic: a row of KPI tiles with very large numbers, gauges for rates, donuts and bars for mix, and a short ranked list. That is the glanceable layout this wall needs.

## What Changes

- Fit all four zones on the actual display in use, including a 4K panel whose CSS viewport is smaller than 3840×2160 because of OS scaling, browser chrome, or a maximized window. Use the available screen or window size, and keep kiosk/fullscreen as the wall path.
- Make classic and wallboard a single-screen MSP mosaic: KPI tiles, gauges, mix charts, and short exception lists for Network, Tickets & SLA, Security, and Business stay visible together without page scrolling.
- Increase type so KPI numbers, gauge values, and chart labels remain readable from a standing distance across an office.
- Color KPI numbers with the existing ok / warn / critical tones, so a non-zero offline, overdue, or soon-renewal count reads as an alert from across the room.
- Add live visualizations from data the Workers already return:
  - Network: online, offline, and warning KPI tiles; a health donut; a bar of clients with the most offline or warning devices.
  - Tickets: open, overdue, unassigned, waiting, and on-hold KPI tiles from Halo aggregate counts; a pressure mix of those counts; a short urgent-ticket list. Owner or status bars use the current recent-ticket slice and say so.
  - Security: Secure Score and MFA gauges; incident and access KPI tiles; bars of the lowest-score and lowest-MFA tenants.
  - Business: company, license, and renewal KPI tiles; a renewal-urgency comparison of 14-day versus 45-day renewals; the soonest named renewals.
- Show a last-updated stamp on each zone or widget when the snapshot provides one.
- Keep square corners, Geist, compact filters, urgency sorting, branding, edit mode, kiosk, now-playing, and 60-second polling.
- Leave out widgets the current payloads cannot support honestly: 14-day opened-versus-closed history, CSAT, technician scorecards with photos, billed MRR, Azure cost, activity points, a BrightGauge account, and a freeform gauge builder.

## Capabilities

### New Capabilities

- `dashboard-wall-fit`: The main MSP board fills the physical display in use and keeps all four zones on one screen, including scaled 4K viewports.
- `dashboard-visuals`: BrightGauge-style KPI tiles, gauges, and mix charts for the four zones, drawn from the current live snapshot.

### Modified Capabilities

- None. The living `dashboard` spec still lacks a Purpose section, and `fourk-msp-overview` has not been archived into living specs. This change adds wall-fit, visuals, viewport, context, and appearance deltas rather than editing those missing living files.

## Impact

- Frontend: `NocDashboard.svelte`, `Wallboard.svelte`, `ZoneCard.svelte`, list and context components, new KPI, gauge, and chart components, and appearance tokens.
- Data: still the same Cloudflare Workers and parsed snapshots. Charts use current counts, mixes, and thresholds already on those snapshots. Halo `recentTickets` is an urgent slice, so ticket mix charts that depend on that slice must not claim to cover every open ticket.
- Out of scope: new Worker endpoints, BrightGauge account integration, a drag-and-drop gauge builder, historical snapshot storage, CSAT, technician scorecards, Pax8 revenue charts, writing data back to any system, and rotating multi-dashboard playlists.
