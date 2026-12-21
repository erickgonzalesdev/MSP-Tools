# Design: 4K bird's-eye MSP overview

## Context

See `proposal.md` for motivation. Classic renders four zone cards in a two-column grid. Each card shows a 2-up stat grid and an 8-row list, so Security and Business sit below the first screen on typical office displays. Wallboard renders twelve equal KPI tiles plus now-playing. Those tiles show a label and a number. The NOC store already computes client network rollups, Halo waiting-on-client and on-hold counts, CIPP tenant lists, and Huntress incidents, but the UI keeps only a few totals and short lists.

Live payload facts used by this design:

- Halo: `openCount`, `overdueCount`, `unassignedCount`, `waitingOnUsCount`, `waitingOnClientCount`, `onHoldCount`, and a short `recentTickets` slice with client, agent, status, priority, due, overdue, on-hold, and waiting-on-client.
- Network Workers: per-source device totals plus per-client rollups. Ninja devices include `lastContact` and `role`.
- CIPP: `avgSecureScore`, `avgMfaPercent`, `tenantCount` / `totalTenants`, `lowScoreTenants[{tenant, securePercent}]`, `lowMfaTenants[{tenant, mfaPercent}]`, and `noAccess[{tenant, error}]`.
- Huntress incidents: subject, severity, status, platform, and sent time.
- Pax8: company count, active license quantity, and renewals inside 45 days.

## Goals / Non-Goals

**Goals:**

- Put classic and wallboard main sections on one 3840×2160 screen with no page scroll.
- Turn both pages into an MSP bird's-eye view: fleet health, ticket pressure, security posture, and upcoming commercial risk, each with who and why.
- Use Worker fields already fetched. Do not add endpoints.

**Non-Goals:**

- Charts of historical trends.
- Per-technician scorecards.
- Changing Worker APIs, Docker deploy shape, or now-playing behavior.
- Making every laptop-sized window a no-scroll board.

## Decisions

### 4K viewport is 3840×2160 CSS pixels

The no-scroll target is a fullscreen 3840×2160 CSS viewport at 100% zoom, which is the usual 4K wallboard size. OS display scaling can shrink the CSS viewport; verification uses the CSS size the browser reports.

At that size the shell uses the viewport height: header and filters stay in a short band, the four zones fill the remaining board, and now-playing sits as a thin strip. The page itself does not scroll. If a zone list cannot show every remaining match, it keeps the existing top-slice and remaining-count note rather than growing the page.

Smaller viewports may scroll the page. They still use the richer zone content, stacked if needed.

Alternative considered: require no-scroll at 1920×1080 as well. Rejected because the request names 4K, and a dense MSP board at 1080p would crush the context lines.

Alternative considered: keep page scroll and only shrink type. Rejected because the request is that the main sections fit on 4K without scrolling.

### Classic stays four zones, laid out as a 2×2 board

Classic keeps Network, Tickets & SLA, Security, and Business as the main sections. On a wide 4K board they sit in a 2×2 grid that fills the viewport. Each zone keeps its stats and its sorted exception list. The stats become a compact context strip: the count, plus the share or companion count that makes the number readable. The list stays the current urgency sort and cap, with extra row context that already exists on the models.

Classic filters remain on that page and continue to narrow stats and lists.

Alternative considered: drop lists from classic so only KPIs remain. Rejected because an MSP board without the offline devices and overdue tickets is still just boxes.

### Wallboard becomes four zone panels, not twelve isolated KPIs

Wallboard uses the 4K canvas as four zone panels. Each panel shows that zone's headline metrics and the worst or soonest items that explain them:

- Network: online, offline, warning, monitored total, clients with offline devices, and the top offline or warning devices.
- Tickets: open, overdue, unassigned, waiting on us, waiting on client, on hold, and the overdue or otherwise urgent recent tickets with client and owner.
- Security: Secure Score, MFA, low-score tenant count, low-MFA tenant count, CIPP no-access tenants, open incidents, critical/high incidents, and the named worst tenants and incidents.
- Business: companies, licenses, renewals within 45 days, renewals within 14 days, and the soonest renewals.

Now-playing remains a tile that can be hidden or reordered. Default wallboard tiles migrate from one KPI tile per metric to one panel tile per zone, plus now-playing. Existing saved KPI layouts are rewritten to those zone panels on load so a browser with an old document still gets the new board. Edit mode hides and reorders the zone panels.

Alternative considered: keep the twelve KPI tiles and add a subtitle under each number. Rejected because the wallboard would stay a wall of boxes, and 4K would still be mostly empty chrome around isolated values.

### Parse and publish the context the Workers already return

Extend the parsed snapshots and zone views:

- Keep `network.rollups` on the network zone so the UI can list clients with offline or warning counts.
- Keep `waitingOnClient` and `onHoldCount` on the ticket snapshot and show both on the ticket zone. `parseHalo` already reads `waitingOnClientCount` and each ticket's `waitingOnClient` / `onHold`; it does not yet keep `onHoldCount`.
- Keep CIPP `lowScoreTenants`, `lowMfaTenants`, and `noAccess` as named rows, not just counts. Current parse stores only list lengths and a no-access note.
- Keep Huntress `sent_at` on incidents when present.
- Compute monitored device total as online + offline + warning from the current network view.
- Compute renewals within 14 days from the existing renewal list.

Classic filters continue to apply. When a client or status filter is active, context rows follow the same filtered set the lists already use. Unfiltered ticket headline counts stay the Halo totals, because `recentTickets` is only a slice of the 169 open tickets.

Alternative considered: fetch extra Worker routes for full ticket or device inventories. Rejected because the current endpoints already return the totals and exception slices an overview needs, and new routes are out of scope.

### Dense rows, square surfaces, Geist

The 4K board uses the existing square surfaces and Geist type. Zone panels use compact metric chips and single-line or two-line exception rows so four zones plus a now-playing strip fit. Nested list scrollbars stay gone.

## Risks / Trade-offs

- [4K no-scroll vs more context] → Density and the existing list cap keep the board inside the viewport. Remaining-count notes stay when more rows exist.
- [Halo recent list is not the full open queue] → Headline counts use Halo totals. The list is labeled as the current urgent slice, not every open ticket.
- [Old saved wallboard documents list KPI tiles] → Load migration rewrites those tiles to zone panels and preserves hidden/visible state for now-playing.
- [CIPP batch payloads] → Use the tenant lists the current `/status` payload already returns. Do not add CIPP paging in this slice.
- [Living dashboard spec is still incomplete] → This change adds new capability specs and leaves that living file for a later archive repair.

## Migration Plan

- First load after the change shows the 2×2 classic board and the four-panel wallboard.
- Saved branding stays. Saved wallboard KPI tiles migrate to zone panels. Classic zone tiles stay.
- Rollback is reverting the frontend change. No Worker or Docker migration.

## Open Questions

- None that block apply. Exact row counts inside each 4K zone can be chosen during implementation as long as the no-scroll and context requirements hold.
