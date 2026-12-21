# Design: Initial Altec NOC Dashboard

## Approach

1. Keep the existing store (`src/lib/stores/noc.svelte.ts`) and endpoints (`src/lib/endpoints.ts`).
2. Inspect each Worker response (or the reference HTML) and tighten the types in `src/lib/types.ts`.
3. Add pure parse functions (one per endpoint) so the store stays thin.
4. Port the org-alias and inactive-client logic from `reference/altec-noc-original.html` into a small `src/lib/clients.ts`.
5. Expand `ZoneCard` / add list components for devices and tickets.
6. Add a simple chip filter bar that updates the store or a derived view.

## Components

- `NocDashboard.svelte` — layout + filter bar
- `ZoneCard.svelte` — summary stats
- `DeviceList.svelte` / `TicketList.svelte` — detail lists
- Optional: kiosk toggle (hide chrome, force dark)

## Data flow

```
Workers → parse* → noc store → filtered view → ZoneCard / lists
```

## Notes

- Prefer Svelte 5 runes.
- Use shadcn-svelte components where they exist; fall back to plain Tailwind if a component is missing.
- Do not hardcode Worker URLs outside `endpoints.ts`.
- Reference HTML is the source of truth for filtering and zone membership.
