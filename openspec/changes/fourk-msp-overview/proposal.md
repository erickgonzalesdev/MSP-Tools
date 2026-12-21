# Proposal: 4K bird's-eye MSP overview

## Why

Classic and wallboard currently read as a stack of unlabeled number boxes. Classic two-column cards plus 8-row lists push Security and Business below the fold, and the wallboard shows large totals with no owner, client, share, or next action. A wall or office 4K display needs the whole board on one screen, and an MSP operator needs a bird's-eye view of who is unhealthy, who owns the work, and what is about to expire.

## What Changes

- Fit the classic page and the wallboard on a 3840×2160 viewport without page scrolling, including kiosk mode. Smaller screens may still scroll the page as a whole.
- Rebuild both pages as a four-zone MSP overview: Network, Tickets & SLA, Security, and Business each show the headline counts plus the operational context already present in the Worker payloads.
- Keep every metric paired with its denominator, share, or worst offenders. Examples: offline devices out of the monitored fleet and the clients with those outages; overdue tickets out of open work, waiting-on-client and on-hold counts, and the named tickets with owners; Secure Score and MFA with the named low-score and low-MFA tenants; renewals with the soonest expirations.
- Surface parsed fields the current UI drops: client network rollups, device last contact, waiting-on-client and on-hold ticket counts, CIPP low-score and low-MFA tenant lists, tenants without CIPP access, and Huntress incident platform and sent time.
- Treat ticket lists as a recent exception slice. The open, overdue, unassigned, and waiting counts remain the Halo totals unless a classic filter is active.
- Keep compact filters, urgency sorting, list caps, branding, edit mode, kiosk, now-playing, and 60-second polling.

## Capabilities

### New Capabilities

- `dashboard-viewport`: Classic and wallboard main sections fit a 4K viewport without page scrolling.
- `dashboard-context`: Bird's-eye MSP context on both pages, using live Worker data already fetched today.

### Modified Capabilities

- None. The living `dashboard` spec still lacks a Purpose section and does not define wallboard tiles or metric context. This change adds the two capabilities above rather than editing that file.

## Impact

- Frontend: `NocDashboard.svelte`, `ZoneCard.svelte`, `Wallboard.svelte`, list components, `noc.svelte.ts`, `parse.ts`, `types.ts`, and default page tiles.
- Data: still the same Cloudflare Workers. The change parses and displays fields those Workers already return.
- Out of scope: new Worker endpoints, historical charts, writing tickets or devices back to any system, technician performance scorecards, billing or Pax8 price totals, Glance-style YAML layout, a freeform gauge builder, and inventing SLA rules that the Halo payload does not already express.
