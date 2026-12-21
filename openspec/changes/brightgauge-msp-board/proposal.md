# Proposal: BrightGauge-style MSP wallboard

## Why

The current board still fails as a main office MSP dashboard. On a real 4K screen it often shows only Network and Tickets, because the 2×2 fit lock waits for a 3840×2160 CSS viewport. Windows scaling, browser chrome, and a non-fullscreen window commonly report a smaller CSS size, so Security and Business drop below the fold. Type is sized for a laptop (`text-xs` labels, `text-xl` numbers, `text-sm` rows), which is hard to read from across a room. The board also has no gauges or charts, so it still reads as lists of values rather than a BrightGauge-style operations wall.

## What Changes

- Fit all four zones on the actual display in use, including a 4K panel whose CSS viewport is smaller than 3840×2160 because of OS scaling, browser chrome, or a maximized window. Use the available screen or window size, and keep kiosk/fullscreen as the wall path.
- Make classic and wallboard a single-screen MSP overview: Network, Tickets & SLA, Security, and Business stay visible together on that display without page scrolling.
- Increase type, gauge values, and row text so the board is readable from a standing distance across an office, not only from a desk.
- Add live visualizations from data the Workers already return: fleet health mix, ticket pressure mix, Secure Score and MFA gauges against the current thresholds, and renewal urgency. Keep a short exception list under each visual so the chart still names clients, owners, or tenants.
- Keep compact filters, urgency sorting, branding, edit mode, kiosk, now-playing, and 60-second polling.
- Leave historical trend warehouses, a freeform BrightGauge gauge builder, CSAT, per-tech hours, and billing charts out of this slice, because those feeds are not in the current Worker payloads.

## Capabilities

### New Capabilities

- `dashboard-wall-fit`: The main MSP board fills the physical display in use and keeps all four zones on one screen, including scaled 4K viewports.
- `dashboard-visuals`: BrightGauge-style gauges and charts for the four zones, drawn from the current live snapshot.

### Modified Capabilities

- None. The living `dashboard` spec still lacks a Purpose section, and `fourk-msp-overview` has not been archived into living specs. This change adds wall-fit, visuals, viewport, context, and appearance deltas rather than editing those missing living files.

## Impact

- Frontend: `NocDashboard.svelte`, `Wallboard.svelte`, `ZoneCard.svelte`, list and context components, new gauge/chart components, and appearance tokens.
- Data: still the same Cloudflare Workers and parsed snapshots. Charts use current counts, mixes, and thresholds already on those snapshots.
- Out of scope: new Worker endpoints, BrightGauge account integration, a drag-and-drop gauge builder, historical snapshot storage, CSAT, technician scorecards, Pax8 revenue charts, writing data back to any system, and rotating multi-dashboard playlists.
