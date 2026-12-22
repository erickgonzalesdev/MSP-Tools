# Design: Dashboard shell

## Context

See `proposal.md` for motivation. The app is a single Vite page: `NocDashboard.svelte` renders four hardcoded `ZoneCard`s from `noc.svelte.ts`. Theme tokens in `src/app.css` are the default shadcn palette, and `index.html` forces the dark class. There is no router and no saved layout. The web target is a static nginx image, and Tauri has no dashboard storage commands.

## Goals / Non-Goals

**Goals:**

- Keep one poll store and render it through page definitions.
- Make branding and layout editable in the browser on both targets.
- Keep the static web deploy unchanged.

**Non-Goals:**

- A shared config service or Docker volume.
- Drag-and-drop column resizing or a custom gauge builder.
- Syncing edits between browsers except by JSON export and import.

## Decisions

### Page catalog instead of a freeform builder

Ship two built-in pages: `classic` and `wallboard`. Each page is a list of tiles with an id, title, and widget kind (`zone`, `kpi`, `list`). Edit mode only changes visibility and order. A freeform builder is deferred because the current data model is four zones, not arbitrary datasets.

Alternative considered: one page with a layout toggle. Rejected because the request asks for multiple dashboard pages, including one that resembles the current board.

### Hash routes, no new router dependency

Use the URL hash (`#/classic`, `#/wallboard`) so the static nginx build needs no rewrite rules. Tauri and the browser both support hash navigation.

Alternative considered: adding a client router package. Rejected for this slice because two pages do not need it.

### Browser storage on both targets

Save `{ branding, pages }` in `localStorage` under one key. Tauri's webview and the static site both have `localStorage`, so the same frontend code works in both. Export downloads that JSON; import replaces it after a basic shape check.

Alternative considered: a small API plus a volume. Deferred because it changes the Portainer deploy and needs a write path the static image does not have.

Tauri-specific note: desktop and web do not share storage. Moving a board between them uses export and import.

### Branding as CSS variables

Store logo as a data URL and colors as a small set of hex values. Apply them to the existing CSS variables on `document.documentElement`. Default colors stay the current dark theme until the operator changes them. Logo files are limited to a small image so localStorage stays usable.

Alternative considered: shipping Altec colors in the repo. Deferred because the brand colors and logo file were not provided.

### Edit mode is separate from kiosk

View mode shows page switcher, branding is edited from a settings panel, and kiosk hides the switcher, filters, and edit controls. Kiosk continues to use the Fullscreen API already in `NocDashboard.svelte`.

## Risks / Trade-offs

- [Edits stay on one browser] → Export and import cover moving a board; shared storage is a later change.
- [localStorage quota for a logo] → Reject oversized images and keep the logo as a compressed data URL.
- [Living dashboard spec was never archived from the first change] → This delta modifies the requirements that exist in `openspec/specs/dashboard/spec.md` today.
- [Classic page cannot match the original HTML] → The reference file is a stub; classic means the current four-zone board.

## Migration Plan

- First load with empty storage shows the classic page and the current dark theme.
- Rollback is deleting the localStorage key or importing a previous export.
- No server migration.

## Open Questions

- Exact Altec logo file and brand colors can be filled in when those assets are available. Until then the editor accepts an uploaded logo and color values.
