# Proposal: Compact filters and sorted lists

## Why

The classic page starts with dozens of company chips and short scrolling lists inside each zone. That crowd the top of the board and force nested scrollbars. Operators need to pick a company and status from a compact control, and then read sorted list rows without those inner scroll areas.

## What Changes

- Replace the wrapped company and status chip rows with compact client and status selectors on the classic page.
- Keep filtering the live zone stats and lists by the selected client and status.
- Add a clear sort order for devices, tickets, incidents, and renewals so the important rows rise first.
- Remove the fixed-height overflowing list boxes so zone lists no longer show nested scrollbars.
- Cap each list to a short top slice of the sorted rows, with a count of remaining matches when more exist.
- Leave the wallboard, branding, edit mode, kiosk, and now-playing behavior unchanged.

## Capabilities

### New Capabilities

- `dashboard-filters`: Compact classic-page client and status selection that still filters live zone data.
- `dashboard-lists`: Sorted zone lists without nested scrollbars, showing the top matches and a remaining-count note.

### Modified Capabilities

- None. The broken living `dashboard` spec still describes the original four-zone board and does not define the chip filter bar or list heights. This change adds the filter and list capabilities above rather than editing that file.

## Impact

- Frontend: `FilterBar.svelte`, `NocDashboard.svelte`, `DeviceList.svelte`, `TicketList.svelte`, `IncidentList.svelte`, `RenewalList.svelte`, and the NOC store filter helpers.
- Out of scope: wallboard layout changes, saved per-browser filter persistence, multi-client selection, free-text search, custom column builders, scrollbar restyling that keeps nested scroll areas, and Glance-style config for list widgets.
