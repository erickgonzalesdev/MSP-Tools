---
type: architecture
title: Config Service and Web Runtime
description: Node config service and Portainer runtime that serve the Svelte app, persist dashboard YAML and logo files, and expose RSS, map, and calendar feed endpoints.
tags: [architecture, config-service, web, docker, feeds]
verified:
  - by: openwiki/0.11.0
    at: 2026-12-25T18:24:18.176Z
sources:
  - id: openwiki-source-b79fbbd921df689b4bbdc82f
    resource: repo://docker-compose.yml
  - id: openwiki-source-bb1ebe868e35e9e500714501
    resource: repo://Dockerfile
  - id: openwiki-source-8fb6a55c52cc89b46ca347fc
    resource: repo://server/config-server.mjs
  - id: openwiki-source-03df63eabbe826cb95bd18dc
    resource: repo://server/config-store.mjs
  - id: openwiki-source-a9251ead51da66728d3596ba
    resource: repo://server/remote-feeds.mjs
  - id: openwiki-source-0caf229947b893be2fd81120
    resource: repo://src/tests/unit/config-server.test.ts
  - id: openwiki-source-5e1b077422a94ae165e88e4e
    resource: repo://vite.config.ts
generated: { by: "pi", at: "2026-12-25T18:24:18.176Z" }
---

The web deployment is a Node HTTP service in `server/` that serves the built Svelte frontend and the dashboard configuration API. It is also mounted into Vite during development, so browser-only work uses the same `/api/*` endpoints without running Docker ([`vite.config.ts`](../../vite.config.ts), [`server/config-server.mjs`](../../server/config-server.mjs)).

## Runtime shape

- `createConfigMiddleware(dir)` intercepts requests whose path starts with `/api/`, handles them, and leaves all other requests to the next middleware. When the module is executed directly, it creates an HTTP server that serves static files from `STATIC_DIR` with an `index.html` fallback and listens on `PORT`.
- Defaults: `CONFIG_DIR` is `noc-config` beside the server directory, `STATIC_DIR` is `dist`, and `PORT` is `80`. Docker sets them to `/config`, `/app/dist`, and `80`; `docker-compose.yml` maps host port `8080` to container port `80` and mounts `./noc-config` at `/config`.
- Vite development mounts the middleware against `./noc-config` while Vite listens on port `1420` with strict port. Vite does not proxy external API traffic; the frontend calls the Cloudflare Worker endpoints directly and uses `/api/*` for local configuration and feeds.

## HTTP API

| Method and path | Behavior |
| --- | --- |
| `GET /api/config` | Returns `dashboard.yaml` as `text/yaml`; returns `404` when the file is missing. |
| `PUT /api/config` | Reads at most 1,000,000 bytes, validates the YAML, writes `dashboard.yaml`, and returns `204`. Invalid documents return `400` and leave the existing file untouched. |
| `GET /api/config/revision` | Returns JSON `{ "revision": "<config stamp>:<logo stamp>" }` for change polling. Each stamp is the file's modification time and size, or `missing`. |
| `GET /api/logo` | Returns `logo.png` with its content type, or `404` when absent. |
| `PUT /api/logo` | Accepts up to 200,000 bytes and writes `logo.png`; oversized logos return `400`. |
| `DELETE /api/logo` | Removes `logo.png`. |
| `POST /api/rss` | Accepts a JSON body `{ "urls": ["https://..."] }` up to 20,000 bytes and returns `{ "items": [...], "errors": [...] }`. |
| `GET /api/map` | Returns Halo-backed site locations as `{ "configured", "sites", "note" }`. |
| `GET /api/calendar` | Returns `{ "source", "events", "note" }` from Halo appointments or a configured ICS feed. |

## Configuration storage and validation

`server/config-store.mjs` owns the two files: `dashboard.yaml` and `logo.png`. `writeConfig` calls `validateConfigYaml` before writing. The validator requires a parsed object with `version: 1`, a `branding` object, and either a `pages.main`/`pages.classic`/`pages.wallboard` page or a legacy `page` entry. A present `rotation.seconds` must be a positive finite number, and feed values (`feeds.closedToday`, `feeds.reviews`, `feeds.calendarIcs`, and every string in `feeds.rss`) must be HTTP or HTTPS URLs. The regression test in `src/tests/unit/config-server.test.ts` writes a valid document, reads it back, then verifies that an invalid `rotation.seconds: 0` write rejects and leaves the earlier file intact.

The revision string changes when either file's mtime or size changes, which lets the frontend watch external edits to the mounted config directory. The browser `ConfigBackend` in `src/lib/dashboard/configBackend.ts` maps these endpoints to `readConfig`, `writeConfig`, `readRevision`, `readLogo`, and `writeLogo`; the Tauri backend provides the same interface through Rust commands (see [Desktop Runtime and Tauri Commands](desktop-runtime.md)).

## Remote feed service

`server/remote-feeds.mjs` handles outbound feeds on behalf of the browser:

- **URL and network safety:** `publicHttpUrl` accepts only HTTP(S) URLs and rejects embedded credentials. `assertPublicHost` rejects `localhost`, `.localhost`, `.local`, literal private/loopback IPs, and DNS answers that resolve to private addresses. Fetches use a 15-second timeout and cap responses at 4,000,000 bytes.
- **RSS:** `loadRss` fetches each URL, parses RSS or Atom entries into `{ id, title, link, source, published }`, sorts newest first, returns at most 40 items, and records per-URL failures in `errors` instead of failing the whole request.
- **Map:** `loadMapSites` requires `HALO_BASE_URL`, `HALO_CLIENT_ID`, and `HALO_CLIENT_SECRET` (optional `HALO_TENANT`). It obtains a Halo OAuth token, reads the first page of up to 200 sites, and geocodes missing coordinates through OpenStreetMap Nominatim with a cache in `noc-config/geocode-cache.json` and a 1.1-second delay between lookups. Without Halo credentials it returns `configured: false` with an explanatory note.
- **Calendar:** `loadCalendar` prefers Halo appointments when Halo is configured, querying the current day through two days ahead. If Halo is unavailable or unconfigured, it falls back to the ICS URL in `feeds.calendarIcs` and parses `VEVENT` entries. With neither source it returns `source: "none"` and a note explaining the options.

All outbound requests use the `AltecNOC/1.0 (dashboard feed reader)` user agent. Feed URLs and Halo credentials are read on the server, so browser clients never receive the Halo client secret.

## Container deployment

The multi-stage `Dockerfile` builds the frontend with `node:22-alpine` and `npm ci`, then runs `npm run build`; the runtime stage installs production dependencies, copies `dist` and `server`, and starts `node server/config-server.mjs` on port 80. `docker compose up -d --build` launches the `altec-noc` service with the bind mount for persistent configuration. The image and compose file are the documented Portainer path; see [Build, Test, and Release Workflows](../workflows/build-test-release.md) for CI and release automation.

## Related pages

- [Frontend Dashboard Architecture](frontend-dashboard.md)
- [Desktop Runtime and Tauri Commands](desktop-runtime.md)
- [Quickstart](../quickstart.md)
