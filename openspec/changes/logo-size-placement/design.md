# Design: Logo size and placement

## Context

See `proposal.md` for motivation. Branding already stores `logoDataUrl` and renders it as a 40×40 image beside the title in `NocDashboard.svelte`. Branding is saved in localStorage and in Export JSON. The wall title is larger than the laptop title, but the logo size does not change.

## Goals / Non-Goals

**Goals:**

- Make the header logo readable on the wall.
- Let Branding choose beside-title or middle-top placement.
- Persist placement with the existing branding document.

**Non-Goals:**

- Changing the 200 KB upload limit.
- A separate kiosk-only logo.

## Decisions

- Add `logoPlacement: 'start' | 'center'` to branding. Missing values parse as `start`, so existing saved boards keep the current position.
- Render with a max height and `object-contain`, not a fixed square, so a wide logo is not crushed. Laptop max height about 64px. Wall max height about 96px, and larger again on very wide walls.
- Center placement uses a three-part header: title block on the left, logo in the center, controls on the right. On a narrow header the logo can wrap under the title rather than covering the buttons.
- Add the placement control to `BrandingPanel.svelte` next to the logo file input. Use the existing button pattern.
- Tauri and the web build share the same header and storage.

Alternatives considered: keeping the 40px square and only adding placement, which leaves the wall logo too small; and always centering the logo, which removes the current position the operator asked to keep.

## Risks / Trade-offs

- [A large centered logo crowds the header on a short wall] → Cap the logo height and let the header wrap before it covers the zone cards.
- [Old imported JSON has no placement] → Parse a missing placement as `start`.

## Migration Plan

Existing saved branding without `logoPlacement` continues to show the logo beside the title. Rollback ignores the new field.

## Open Questions

- None. Exact pixel caps can be adjusted during the wall check as long as the logo is clearly larger than 40px.
