# Tasks: 4K bird's-eye MSP overview

## 1. Parse and publish context

- [ ] 1.1 Keep network client rollups, ticket waiting-on-client and on-hold totals, named CIPP low-score / low-MFA / no-access tenants, and incident sent time on the snapshots the UI reads
- [ ] 1.2 Publish monitored device total, renewals within 14 days, and filtered context rows from the NOC store
- [ ] 1.3 Add unit tests for the new parsed fields and derived context counts

## 2. 4K layout

- [ ] 2.1 Lay out the classic page as a 2×2 zone board that shows all four zones on a 3840×2160 viewport without page scrolling
- [ ] 2.2 Lay out the wallboard as four zone overviews that fit a 3840×2160 viewport without page scrolling
- [ ] 2.3 Keep kiosk mode on both pages inside the same 4K no-scroll board, with now-playing as a thin strip
- [ ] 2.4 Keep nested list scrollbars off, and allow whole-page scroll only below the 4K viewport size

## 3. Zone context UI

- [ ] 3.1 Show Network counts with monitored total, clients that have offline or warning devices, and top unhealthy devices
- [ ] 3.2 Show ticket totals with waiting-on-client, on-hold, and urgent recent tickets that include client and owner
- [ ] 3.3 Show Secure Score and MFA with named low-score tenants, low-MFA tenants, CIPP no-access tenants, and top incidents
- [ ] 3.4 Show business counts with 14-day and 45-day renewal pressure and the soonest renewals
- [ ] 3.5 Replace default wallboard KPI-only tiles with zone overview panels, and migrate saved KPI layouts on load

## 4. Integration

- [ ] 4.1 Verify classic filters, list sorting and caps, branding, edit mode, kiosk, now-playing, and polling still work
- [ ] 4.2 Verify classic and wallboard at 3840×2160 with no page scroll, and at a smaller viewport with whole-page scroll allowed
- [ ] 4.3 Run `npm run check` and `npm run test:unit` and verify both succeed

## Workflow follow-up

- Archive the change after review.
- Repair the living dashboard spec before archiving later dashboard changes, if that spec is still missing its Purpose section.
