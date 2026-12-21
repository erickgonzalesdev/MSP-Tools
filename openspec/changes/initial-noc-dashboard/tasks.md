# Tasks: Initial Altec NOC Dashboard

## 1. Types & parsers

- [x] Confirm real JSON shapes from each Worker (or extract from reference HTML)
- [x] Update `src/lib/types.ts` to match
- [x] Add `src/lib/parse.ts` with one parser per endpoint
- [x] Wire parsers into `noc.svelte.ts` (replace stubs)

## 2. Client filtering

- [x] Port `ORG_ALIASES` and `inactiveClientNames` from the reference HTML into `src/lib/clients.ts`
- [x] Apply filtering before zone stats are computed

## 3. UI

- [x] Ensure shadcn Card (and Badge if useful) are installed
- [x] Expand `ZoneCard` to show tone (ok/warn/critical)
- [x] Add device list under Network
- [x] Add ticket list under Tickets & SLA
- [x] Add a chip filter bar (client / status) that filters the view

## 4. Polish

- [x] Dark theme by default (kiosk-friendly)
- [x] Loading and error states per zone
- [x] Confirm 60s poll still works and can be paused

## 5. Targets

- [x] Verify `npm run tauri dev` shows live data
- [x] Verify `docker compose up` serves the same view
