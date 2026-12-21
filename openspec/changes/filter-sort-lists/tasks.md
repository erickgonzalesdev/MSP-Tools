# Tasks: Compact filters and sorted lists

## 1. Compact filters

- [ ] 1.1 Replace the classic-page client chip grid with a compact client selector that includes an all-clients option and verify choosing a client still filters zone stats and lists
- [ ] 1.2 Replace the status chip row with a compact status selector that includes an all-statuses option and verify choosing a status still filters the matching rows
- [ ] 1.3 Remove the filter bar's nested scrollbar and verify dozens of clients no longer render a wrapped chip grid

## 2. Sorted capped lists

- [ ] 2.1 Sort devices, tickets, incidents, and renewals with the urgent rows first and verify unit tests cover those orders
- [ ] 2.2 Remove the fixed-height overflowing list boxes and verify the four zone lists no longer use nested scrollbars
- [ ] 2.3 Cap each list to the top 8 sorted matches, show a remaining-count note when more exist, and verify a unit or component test covers the capped count

## 3. Integration

- [ ] 3.1 Verify classic filtering, wallboard counts, branding, edit mode, and kiosk still work after the filter and list change
- [ ] 3.2 Run `npm run check` and `npm run test:unit` and verify both succeed

## Workflow follow-up

- Archive the change after review.
- Repair the living dashboard spec before archiving later dashboard changes, if that spec is still missing its Purpose section.
