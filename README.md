# Altec Network Operations Center

Custom MSP NOC dashboard built on the [tauri2-svelte5-shadcn](https://github.com/alysonhower/tauri2-svelte5-shadcn) template. It recreates the single-file dashboard in `reference/altec-noc-original.html` as a Svelte 5 + shadcn application with two deployment targets: a Tauri 2 desktop app (Windows installable primary target, with window title **Altec Network Operations Center**) and a Svelte web app served by the Node config service in `server/` for Docker/Portainer.

The dashboard polls Cloudflare Worker endpoints for NinjaRMM, HaloPSA, Meraki, Peplink, UniFi, CIPP, Huntress, and Pax8 and renders four NOC zones — Network, Tickets & SLA, Security, and Business — plus the Misc screen.

## Main parts

- **Frontend (`src/`):** Svelte 5 rune stores and a fitted kiosk UI. Boards are `main`, `misc`, `area`, `watch`, and `calendar`, configured by `boards` in `noc-config/dashboard.yaml`. `main` renders the four zones plus now-playing media in the desktop shell. `misc` shows technician recognition and Google reviews. Feed settings are `feeds.closedToday`, `feeds.reviews`, `feeds.rss`, and `feeds.calendarIcs`. The Settings panel and `dashboard.yaml` stay in sync.
- **Config service (`server/`):** Node HTTP service that serves the built Svelte frontend and `/api/config`, `/api/config/revision`, `/api/logo`, `/api/rss`, `/api/map`, and `/api/calendar`. Vite development mounts the same `/api/*` middleware. The service persists `dashboard.yaml` and `logo.png` in the configured directory and handles remote feeds.
- **Desktop shell (`src-tauri/`):** Tauri 2 Rust shell registering desktop configuration, file, and media-control commands. The desktop app stores configuration in the OS app-config directory rather than the web service's `noc-config` directory.
- **OpenSpec (`openspec/`):** Spec-driven development configuration, living specifications, and change proposals.

## Quick start

Prerequisites: Node.js and npm for web work. Tauri desktop work needs Rust stable (Cargo `rust-version` 1.77.2), platform Tauri prerequisites, and on Windows the MSVC Rust toolchain and Visual C++ build tools installed by `scripts/setup-windows.ps1`. Build, test, and release CI workflows use Node 24; the Docker image uses Node 22.

Web development without the Windows compiler:

```bash
npm install   # or npm ci
npm run dev   # Vite on port 1420
```

Desktop development:

```bash
npm run tauri dev
```

On a new Windows PC:

```powershell
npm run dev:windows
```

If Node.js is not installed yet, run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup-windows.ps1 -Dev
```

Local Windows build:

```bash
npm run tauri build
```

Verification commands include `npm run check`, `npm run lint`, `npm run test:unit`, `npm run test:rust`, or `npm test`.

## Docker / Portainer

```bash
docker compose up -d --build
```

Open `http://localhost:8080`. Docker Compose maps host port `8080` to container port `80` and mounts `./noc-config` to `/config`. The Node 22 container runs the config service with `CONFIG_DIR=/config`, `STATIC_DIR=/app/dist`, and `PORT=80`, serving the built frontend and API. `dashboard.yaml` and `logo.png` persist in `noc-config/`.

## Integrations

`area` plots Halo sites when the config service has `HALO_BASE_URL`, `HALO_CLIENT_ID`, and `HALO_CLIENT_SECRET` configured; optional `HALO_TENANT` is also supported. `calendar` uses Halo appointments with those settings, falling back to `feeds.calendarIcs`. `watch` reads the RSS URLs in `feeds.rss`. `misc` uses `feeds.closedToday` and `feeds.reviews`. Halo credentials remain server-side.

## Release

Pushing a `vMAJOR.MINOR.PATCH` tag runs `.github/workflows/release.yml`, which validates version metadata across the repository, builds macOS, Ubuntu, and Windows assets, and publishes the draft release with the Windows NSIS setup executable and MSI installer.

## Documentation

- [OpenWiki home](openwiki/index.md)
- [Quickstart](openwiki/quickstart.md)
- [Config service and web runtime](openwiki/architecture/config-service.md)
- [Desktop runtime and Tauri commands](openwiki/architecture/desktop-runtime.md)
- [Frontend dashboard architecture](openwiki/architecture/frontend-dashboard.md)
- [Build, test, and release workflows](openwiki/workflows/build-test-release.md)
- [Documentation automation](openwiki/workflows/docs-automation.md)
- [Test guide](src/tests/README.md)
- [OpenSpec](openspec/README.md)

OpenWiki and README updates run automatically via `.github/workflows/openwiki-update.yml` on pushes to `main` outside generated-documentation paths, a daily schedule at 08:00 UTC, and manual dispatch. The workflow opens or updates a pull request on branch `openwiki/update` and does not auto-merge. It uses the OpenCode Go proxy with the `OPENCODE_API_KEY` repository secret and preserves partial documentation progress before failing the job if the documentation step failed.

OpenWiki pages are generated from repository evidence; `AGENTS.md` contains just-in-time wiki guidance; `README.md` is synchronized by `.github/scripts/update-readme.mjs`. Treat `openwiki/` as generated documentation rather than hand-edited source.

## Template origin

Forked from [https://github.com/alysonhower/tauri2-svelte5-shadcn](https://github.com/alysonhower/tauri2-svelte5-shadcn) and licensed under the MIT license.
