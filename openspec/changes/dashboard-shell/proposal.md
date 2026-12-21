# Proposal: Dashboard shell

## Why

The live NOC board is a single hardcoded page with default shadcn colors and no logo. Altec needs a self-hosted wallboard they can brand and rearrange in the browser, with more than one dashboard page, while keeping the current four-zone operations view.

## What Changes

- Add a dashboard shell with multiple pages. The default page keeps the current four-zone NOC layout. A second built-in page presents the same live data as a denser KPI wallboard.
- Add branding controls for a logo and theme colors, applied on both the Tauri app and the static web build.
- Add an in-browser edit mode to show, hide, and reorder tiles on the current page, and to switch between view and edit.
- Persist branding and layout edits in the browser, with JSON export and import so a board can be copied to another screen.
- Keep the existing Worker polling, client filters, inactive-client filtering, and 60-second refresh.

## Capabilities

### New Capabilities

- `dashboard-pages`: Multiple dashboard pages, including the classic four-zone NOC page and a KPI wallboard page, sharing the same live data.
- `dashboard-branding`: Operator-set logo and theme colors applied to the dashboard shell.
- `dashboard-editing`: In-browser edit mode for tile visibility and order, with local persistence plus JSON export and import.

### Modified Capabilities

- `dashboard`: The four-zone layout becomes the classic page rather than the only view. Kiosk mode applies to whichever page is open and hides edit controls.

## Impact

- Frontend: `src/App.svelte`, `src/lib/components/NocDashboard.svelte`, new page, branding, and editor components, plus a small local dashboard store.
- Theme: `src/app.css` tokens driven by saved branding.
- No Worker, Tauri command, or Docker image changes are required for this slice. The web build stays a static nginx image.
- Out of scope: shared server-side storage, login, client-facing portals, a freeform gauge builder, historical charts, scheduled reports, writing data back to any system, replacing the Cloudflare Workers, and a pixel clone of the original HTML. The checked-in reference HTML is a stub, so the classic page follows the current four-zone board.
