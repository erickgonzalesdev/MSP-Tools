# Proposal: Logo size and placement

## Why

A saved logo renders at 40×40 pixels beside the title. On the wall that mark is too small to read, and the only placement is the left side of the header. The operator needs a larger logo and a choice between the current position and the middle of the top bar.

## What Changes

- Draw the header logo substantially larger than 40×40, and larger still on the wall layout, while keeping the image's aspect ratio.
- Add a Branding control that places the logo beside the title, which is the current position, or in the middle of the top bar.
- Save the placement with the rest of branding in the dashboard document, including Export JSON and Import JSON.
- Keep the title, page controls, and kiosk header usable with either placement.
- Leave the 200 KB logo limit and the existing clear-logo action in place.

## Capabilities

### New Capabilities

- `dashboard-logo-layout`: The header logo is large enough for a wall display, and the operator can place it beside the title or in the middle of the top bar.

### Modified Capabilities

- None. The living `dashboard` spec still lacks a Purpose section. Logo placement is added as its own capability rather than editing that incomplete living file. The unarchived `dashboard-branding` delta still describes a logo in the header and does not set size or placement.

## Impact

- Frontend: `NocDashboard.svelte` header, `BrandingPanel.svelte`, branding types, document parse and defaults, and the dashboard store.
- Persistence: `altec-noc-dashboard` in localStorage, plus branding JSON import and export.
- Out of scope: a second logo, favicon changes, logo upload above 200 KB, and moving the page buttons into the center.
