---
type: architecture
title: Frontend Dashboard Architecture
description: Svelte 5 dashboard UI, reactive dashboard and NOC stores, board/screen model, feed widgets, and the web/desktop config backend boundary.
tags: [architecture, frontend, svelte, dashboard, boards, feeds]
verified:
  - by: openwiki/0.11.0
    at: 2026-12-25T18:24:18.176Z
sources:
  - id: openwiki-source-391c6b10af049af3a620b92f
    resource: repo://src/lib/components/AreaBoard.svelte
  - id: openwiki-source-7b742d753d64eca3c430f299
    resource: repo://src/lib/components/CalendarBoard.svelte
  - id: openwiki-source-a747e2f52fdc4bbb304f11ca
    resource: repo://src/lib/components/NocDashboard.svelte
  - id: openwiki-source-3d143b02f1a453ed7cae08e7
    resource: repo://src/lib/components/WatchBoard.svelte
  - id: openwiki-source-20cc51c7f2b480b99d2ffda3
    resource: repo://src/lib/dashboard/boards.ts
  - id: openwiki-source-aff9f2f0b0cbe21500b87aa8
    resource: repo://src/lib/dashboard/configBackend.ts
  - id: openwiki-source-a60a535075f07374c489f63e
    resource: repo://src/lib/dashboard/document.ts
  - id: openwiki-source-995c20ff36eefac102a8fc91
    resource: repo://src/lib/dashboard/pages.ts
  - id: openwiki-source-2834bb5846b8e9c4bc96bf65
    resource: repo://src/lib/dashboard/pollSchedule.ts
  - id: openwiki-source-07c092bd1b814cc8cd0d7cb0
    resource: repo://src/lib/dashboard/remote.ts
  - id: openwiki-source-6a762bf10c08eb5d5322a4b8
    resource: repo://src/lib/dashboard/rotation.ts
  - id: openwiki-source-8d4a3b92266f5eabc336fe08
    resource: repo://src/lib/dashboard/screenFit.ts
  - id: openwiki-source-38276080ff4c64d47b6cc50f
    resource: repo://src/lib/dashboard/types.ts
  - id: openwiki-source-42ded5d6bb36ce0a8b4157d3
    resource: repo://src/lib/endpoints.ts
  - id: openwiki-source-175ec73d48501bf69fe4e32a
    resource: repo://src/lib/stores/dashboard.svelte.ts
  - id: openwiki-source-cb1935c86a09416ddbbacd02
    resource: repo://src/lib/stores/noc.svelte.ts
generated: { by: "pi", at: "2026-12-25T18:24:18.176Z" }
---

`src/App.svelte` renders a single `NocDashboard` component with no router. The dashboard is a screen-first kiosk UI: `NocDashboard.svelte` selects one of five boards, applies fitted-screen sizing, and mounts zone or feed widgets. State lives in two Svelte 5 rune-based singletons: `dashboard` owns configuration and navigation; `noc` owns polled operational data.

## Dashboard document model

`src/lib/dashboard/types.ts` defines the persisted `DashboardDocument` (`version: 1`) and its sections: `branding`, `boards`, `pages.main`, `pages.misc`, `pollSchedule`, `alertMuted`, `rotation`, and `feeds`. `Branding` carries optional `logoDataUrl`, `logoFile`, placement (`start`/`center`), and `background`/`card`/`accent` colors. `FeedSettings` holds `closedToday`, `reviews`, `rss[]`, and `calendarIcs`. A `DashboardTile` is one of `zone`, `kpi`, `media`, `recognition`, or `reviews`; zones are `network`, `tickets`, `security`, and `business`.

`src/lib/dashboard/document.ts` provides `defaultDocument`, `parseDocument`, `documentError`, and `ensurePages`. Parsing requires a version-1 object with branding and pages, validates tile kinds and zones, requires positive finite rotation seconds, and accepts only empty or HTTP(S) feed URLs. It accepts legacy aliases: `pages.classic` or `pages.wallboard` are read as `main`, a top-level `page` is read as `main`, and a legacy `logo` field maps to `logoFile`. `migrateBoardTiles` in `pages.ts` replaces older KPI tile sets with the four zone tiles plus a now-playing media tile, while `ensurePages` appends a now-playing tile to `main` when missing. Branding colors are applied to CSS variables through `src/lib/dashboard/theme.ts`.

The default `main` page contains Network, Tickets & SLA, Security, and Business zone tiles plus the media tile. The default `misc` page contains technician recognition and Google reviews tiles. `src/lib/dashboard/boards.ts` defines the five board IDs `main`, `misc`, `area`, `watch`, and `calendar`, their default titles, and validation that requires at least one visible board. `visibleBoards` falls back to all default boards if none are marked visible.

## Stores and lifecycle

`DashboardStore` in `src/lib/stores/dashboard.svelte.ts` holds `doc` with `$state.raw`, plus reactive screen, editing, settings, logo error, config error, schedule error, YAML text, and ready flags. Derived values compute the active page (`misc` or `main`), visible tiles, visible board choices, board title, and board time zone.

- **Load and persistence:** `load()` reads YAML through the config backend. If no file exists, it migrates the legacy `altec-noc-dashboard` localStorage document and persists it; otherwise it parses the stored YAML, records a config error on failure, or applies the document. If a logo file is referenced, it loads the logo bytes and converts them to a data URL. Saving is serialized through a promise chain in `persist()`, which writes YAML, refreshes the stored revision, and surfaces write failures in `configError`.
- **External file watching:** `startWatch()` polls the backend revision every 2 seconds; `refreshFromDisk()` reloads YAML only when the revision changes. `stopWatch()` clears both the watch timer and the rotation timer.
- **Editing API:** setters update logo bytes, poll schedule, rotation, boards, and feeds with validation, then persist. `saveYaml()` parses, canonicalizes via `serializeYamlConfig`, writes, reapplies, and refreshes the revision. Logo uploads reject files over `MAX_LOGO_BYTES` (200,000 bytes). `moveTile` changes tile order and `setTileVisible` toggles visibility on the active page.
- **Rotation:** `rotationDelayMs` returns null unless rotation is enabled with a positive interval; `nextScreen` advances through visible boards only. `restartRotation` schedules the next board and `showScreen` resets the timer.

`NocDashboard.svelte` calls `dashboard.load()` on mount, then starts both the config watch and `noc.start()`. A reactive effect watches the `closedToday` and `reviews` feed settings and calls `noc.pollAll()`. On destroy it stops both stores. The header exposes board selection, edit/settings toggles, alert mute, pause/resume polling, manual refresh, and kiosk mode. Kiosk mode hides editing/settings chrome and requests browser fullscreen; `prefersReducedMotion` disables the flash and confetti animations.

## NOC polling store

`NocStore` in `src/lib/stores/noc.svelte.ts` owns four zone snapshots (`network`, `tickets`, `security`, `business`) plus filter, pause, scheduling, critical-alert, and feed-celebration state. It polls every `POLL_MS` (60 seconds) and runs `pollAll()` immediately on start. Automatic ticks respect `shouldAutoPoll(paused, pollSchedule, now)`: a paused store never polls, and a schedule restricts polling to its configured days and time range in the schedule's IANA time zone. `pollStatusText` reports live polling, outside-hours status, or the next transition; `nextScheduleChange` computes the next boundary, including schedules that cross midnight.

Each poll fans out to six tasks: network (NinjaRMM, Meraki, Peplink, UniFi), tickets (Halo), security (CIPP and Huntress incidents/organizations), business (Pax8 companies/subscriptions), recognition (closed-today JSON), and reviews (Google reviews JSON). Missing/failed endpoints produce either partial data with notes or a zone error, while the remaining polls continue. Parse helpers in `src/lib/parse.ts`, `src/lib/lists.ts`, and `src/lib/clients.ts` normalize payloads and exclude inactive clients.

`clients` and `statuses` are derived option lists for the filter bar. Filters apply canonical client matching and matching status logic per zone, then recompute stats in `publish()`. Critical security incidents from Huntress are tracked by `CriticalAlertTracker`; new critical incidents trigger an 8-second alert banner, a 2-second flash, and an optional ping unless `alertMuted` is set. New Google reviews are tracked by `ReviewAlertTracker`; celebrations last `REVIEW_CELEBRATION_MS` (6 seconds) and are queued while a critical incident is on screen.

## Boards and feed widgets

The active board is rendered by `NocDashboard.svelte`:

- **Main:** `ZoneCard.svelte` renders the four zone tiles with KPI rows, bar lists, donut charts, gauges, device/incident/ticket/renewal lists, and notes. `FilterBar.svelte` drives client/status filtering. `NowPlaying.svelte` renders desktop media controls only when the Tauri bridge is available; editing mode replaces the tiles with per-tile move/show controls.
- **Misc:** `RecognitionCard.svelte` displays the closed-today recognition feed and `ReviewsCard.svelte` displays Google reviews, with their feed errors.
- **Area:** `AreaBoard.svelte` loads `GET /api/map`, maps `MapSite` markers with Leaflet, draws markers by status, and shows a note when Halo is not configured.
- **Watch:** `WatchBoard.svelte` loads `POST /api/rss` with the configured `feeds.rss` URLs, refreshes every 5 minutes, and lists returned items and per-feed errors.
- **Calendar:** `CalendarBoard.svelte` loads `GET /api/calendar`, refreshes every 5 minutes, and displays events or a source note/error.

`src/lib/dashboard/remote.ts` centralizes those feed calls. It throws an explanatory error for news feeds when running inside the Tauri `tauri:` protocol, while map and calendar calls use the same `/api/*` endpoints. The browser config service supplies all three endpoints; see [Config Service and Web Runtime](config-service.md).

## Responsive and kiosk layout

`src/lib/dashboard/screenFit.ts` computes a `ScreenFit` object from viewport size and whether editing or the settings panel is open. Fitted mode uses height-scaled KPI/title/label/row sizes, a stacked single-column layout below 720 pixels, bounded list/chart counts, and optional detail/chart sections. `NocDashboard.svelte` measures the viewport through `svelte:window` and passes `fit` to each board/card. `SettingsPanel.svelte` edits screens, rotation, feed URLs, and raw YAML through the dashboard store.

## Configuration backend boundary

`src/lib/dashboard/configBackend.ts` defines the `ConfigBackend` interface (`readConfig`, `writeConfig`, `readRevision`, `readLogo`, `writeLogo`). `createConfigBackend()` selects the HTTP backend in a normal browser and the Tauri backend when `window.__TAURI_INTERNALS__` exists. The HTTP backend calls `/api/config`, `/api/config/revision`, and `/api/logo`; the Tauri backend invokes `config_read`, `config_write`, `config_revision`, `config_logo_read`, and `config_logo_write`. `MemoryConfigBackend` provides an in-memory implementation for tests, and `logoDataUrl` builds a data URL from logo bytes. The desktop side is documented in [Desktop Runtime and Tauri Commands](desktop-runtime.md).

## Related pages

- [Config Service and Web Runtime](config-service.md)
- [Desktop Runtime and Tauri Commands](desktop-runtime.md)
- [Build, Test, and Release Workflows](../workflows/build-test-release.md)
- [Quickstart](../quickstart.md)
