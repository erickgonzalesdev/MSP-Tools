# Tasks: Initial Altec NOC Dashboard

## 1. Types & parsers

- [ ] Confirm real JSON shapes from each Worker (or extract from reference HTML)
- [ ] Update `src/lib/types.ts` to match
- [ ] Add `src/lib/parse.ts` with one parser per endpoint
- [ ] Wire parsers into `noc.svelte.ts` (replace stubs)

## 2. Client filtering

- [ ] Port `ORG_ALIASES` and `inactiveClientNames` from the reference HTML into `src/lib/clients.ts`
- [ ] Apply filtering before zone stats are computed

## 3. UI

- [ ] Ensure shadcn Card (and Badge if useful) are installed
- [ ] Expand `ZoneCard` to show tone (ok/warn/critical)
- [ ] Add device list under Network
- [ ] Add ticket list under Tickets & SLA
- [ ] Add a chip filter bar (client / status) that filters the view

## 4. Polish

- [ ] Dark theme by default (kiosk-friendly)
- [ ] Loading and error states per zone
- [ ] Confirm 60s poll still works and can be paused

## 5. Targets

- [ ] Verify `npm run tauri dev` shows live data
- [ ] Verify `docker compose up` serves the same view
