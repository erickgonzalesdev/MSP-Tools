# Design: Compact filters and sorted lists

## Context

See `proposal.md` for motivation. The classic page renders `FilterBar.svelte` as two wrapped chip rows inside `max-h-36 overflow-auto`, so dozens of clients become a dense scrolling strip. Zone lists in `DeviceList`, `TicketList`, `IncidentList`, and `RenewalList` use `max-h-56 overflow-auto`, which creates nested scrollbars under the page scroll. Filtering already lives in `noc.svelte.ts` as `clientFilter` and `statusFilter`.

## Goals / Non-Goals

**Goals:**

- Make client and status selection a compact control on the classic page.
- Sort zone lists so urgent rows rise first.
- Remove nested list and filter scrollbars.
- Keep the same filter semantics for zone stats and lists.

**Non-Goals:**

- Persisting the selected filters across browsers.
- Multi-select clients or free-text search.
- Changing wallboard tiles or kiosk chrome.

## Decisions

### Compact selectors instead of chip grids

Replace the chip rows with native select controls, or an equivalent compact shadcn-styled control, for client and status. Keep an explicit all-clients and all-statuses option. The filter bar becomes one short row under the header.

Alternative considered: a searchable combobox. Deferred because a plain select covers the current client and status sets without a new dependency.

Alternative considered: keep chips but only show recent clients. Rejected because the request is to stop muddying the top with the company list, not to shorten it.

### Sort in the list components

Apply a stable sort when rendering each list:

- Devices: offline, then warning, then unknown, then online; tie-break by client and name.
- Tickets: overdue first, then by age or due urgency, then summary.
- Incidents: critical, high, medium, low, unknown; tie-break by client and summary.
- Renewals: ascending `daysUntil`, then client and product.

Keep the NOC store focused on filtering. Sorting belongs with the list presentation so wallboard KPI tiles stay unchanged.

### Cap lists instead of nested scroll

Remove `max-h-56 overflow-auto` from the four lists and `max-h-36 overflow-auto` from the filter bar. Show the first 8 sorted matches in each list. When more matches exist, show a one-line note such as `8 more matching devices`. The page can still scroll as a whole.

Alternative considered: restyle scrollbars to be less visible. Rejected because the request is for the ugly scroll bars to go away, not to hide them.

Alternative considered: show every matching row with no cap. Rejected because a single client with a long device list would make the classic page endless; the top slice keeps the board scannable.

## Risks / Trade-offs

- [Operators cannot jump to a chip by eye] → The select still lists every client alphabetically, and typing in a native select jumps by letter on desktop.
- [Rows beyond the top slice are hidden] → The remaining-count note makes that explicit. Narrowing the client filter reveals that client's full top slice.
- [Status meanings differ by zone] → Keep the current shared status filter behavior from the NOC store. Do not invent per-zone status pickers in this slice.

## Migration Plan

- First load after the change shows the compact selectors with all clients and all statuses selected.
- No saved document migration. Filter state remains in memory for the session, as today.
- Rollback is reverting the frontend change.

## Open Questions

- None. A searchable client combobox can wait until the client count outgrows a native select.
