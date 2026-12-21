# Proposal: Square UI and Geist fonts

## Why

The dashboard still uses shadcn's rounded corners and the browser's default sans font. Altec wants a sharper wallboard: square surfaces everywhere the app draws them, and Geist for all text.

## What Changes

- Remove rounded corners from cards, buttons, inputs, chips, tiles, list rows, the branding panel, and the logo frame.
- Set the theme radius tokens to zero so new surfaces stay square.
- Load Geist and use it for all dashboard text on the Tauri app and the static web build.
- Keep layout, live data, filters, branding, and edit behavior unchanged.

## Capabilities

### New Capabilities

- `dashboard-appearance`: Square dashboard surfaces and Geist typography across the desktop and web builds.

### Modified Capabilities

- None. The current dashboard requirements cover zones, pages, branding, and editing, not corner radius or font family.

## Impact

- Styles: `src/app.css`, including `--radius` tokens and the base font family.
- Components: shadcn button, card, and input styles, plus dashboard list, tile, branding, and logo classes that use `rounded-*`.
- Fonts: self-hosted Geist files so the Tauri app and Portainer build do not depend on a font CDN.
- Out of scope: layout redesign, color or branding behavior changes, new dashboard pages, and restyling native OS chrome such as the window frame or the system color dialog.
