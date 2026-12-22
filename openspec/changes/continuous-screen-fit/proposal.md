# Proposal: Continuous screen fit

## Why

The board still chooses a layout from fixed cutoffs: a wall lock at certain widths and heights, then short, tight, and roomy modes. A window between those cutoffs either scrolls or jumps to a different density. The office wants the most important dashboard data to fit the screen actually in use, including laptop windows that scroll today.

## What Changes

- Size the classic and wallboard layouts from the current window on every screen, including laptop sizes.
- Keep Network, Tickets & SLA, Security, and Business, plus the headline KPI numbers, visible together without page scrolling.
- Scale type, charts, and how many secondary rows appear so the board fills the window and stays readable.
- When the window is short, hide secondary rows before hiding the named exceptions.
- Keep a readable minimum type size. On a very small window, hide the least important rows rather than shrinking the headline numbers below that minimum.
- Replace the current wall-fit, short, tight, and roomy cutoffs with this continuous fit.
- Keep filters, branding, edit mode, and kiosk. Edit mode and the branding panel may still use the normal page flow.

## Capabilities

### New Capabilities

- `dashboard-screen-fit`: Classic and wallboard fit the most important zone data to the current screen size, on wall displays and on laptop windows.

### Modified Capabilities

- None. The living `dashboard` spec still lacks a Purpose section. The unarchived wall-fit and viewport deltas describe fixed large-screen locks. This change adds continuous screen fit rather than editing those missing living files.

## Impact

- Frontend: `wallFit.ts`, `NocDashboard.svelte`, `Wallboard.svelte`, `ZoneCard.svelte`, and the KPI, chart, and list components that currently branch on wall, short, tight, and roomy.
- Layout: laptop pages that currently scroll become a fitted board. Edit mode can still scroll.
- Out of scope: a freeform drag layout, rotating between pages, changing which four zones exist, and fitting the branding or edit panels onto one screen.
