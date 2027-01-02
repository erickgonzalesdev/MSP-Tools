---
type: quickstart
title: Quickstart
description: Orientation to the Altec NOC dashboard, its two deployment targets, prerequisites and toolchains, local development and test commands, integrations, and the OpenWiki map.
tags: [quickstart, overview, development, deployment]
verified:
  - by: openwiki/0.11.0
    at: 2027-01-02T15:15:09.894Z
sources:
  - id: openwiki-source-7f4ca96c132c4dec9a7243fb
    resource: repo://.github/workflows/test-build.yml
  - id: openwiki-source-b79fbbd921df689b4bbdc82f
    resource: repo://docker-compose.yml
  - id: openwiki-source-bb1ebe868e35e9e500714501
    resource: repo://Dockerfile
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-23775c3de52f3ab95a13cb8b
    resource: repo://README.md
  - id: openwiki-source-e22cac5d741a5ba9fad6573c
    resource: repo://scripts/setup-windows.ps1
  - id: openwiki-source-8fb6a55c52cc89b46ca347fc
    resource: repo://server/config-server.mjs
  - id: openwiki-source-a9251ead51da66728d3596ba
    resource: repo://server/remote-feeds.mjs
  - id: openwiki-source-ca67060e890937010b96de80
    resource: repo://src-tauri/Cargo.toml
  - id: openwiki-source-0abfee918aaf0d7e3ea712fc
    resource: repo://src-tauri/tauri.conf.json
  - id: openwiki-source-20cc51c7f2b480b99d2ffda3
    resource: repo://src/lib/dashboard/boards.ts
  - id: openwiki-source-38276080ff4c64d47b6cc50f
    resource: repo://src/lib/dashboard/types.ts
  - id: openwiki-source-42ded5d6bb36ce0a8b4157d3
    resource: repo://src/lib/endpoints.ts
  - id: openwiki-source-5e1b077422a94ae165e88e4e
    resource: repo://vite.config.ts
generated: { by: "openwiki/0.11.0", at: "2027-01-02T15:15:09.894Z" }
---

Altec Network Operations Center is an MSP NOC dashboard built on the [tauri2-svelte5-shadcn](https://github.com/alysonhower/tauri2-svelte5-shadcn) template. It recreates the single-file dashboard in `reference/altec-noc-original.html` as a Svelte 5 + shadcn application with two deployment targets: a Tauri 2 desktop app (Windows-installable primary target, with window title **Altec Network Operations Center**) and a Svelte web app served by the Node config service in `server/` for Docker/Portainer.

## Prerequisites

- **Web development:** Node.js and npm (the repository pins `npm@11.16.0`; the Docker image uses Node 22 and CI uses Node 24). Browser-only work does not need the Windows compiler.
- **Tauri desktop:** Rust stable (the Cargo manifest requires Rust 1.77.2 or newer), the platform Tauri prerequisites, and on Windows the MSVC Rust toolchain plus Visual C++ build tools. On Ubuntu, CI installs `libwebkit2gtk-4.1-dev`, `libappindicator3-dev`, `librsvg2-dev`, and `patchelf`.
- **Windows one-command setup:** `scripts/setup-windows.ps1` checks for npm, installs Node LTS, Rust up and the MSVC toolchain, and the Visual C++ build tools when missing, then runs `npm install`. `npm run dev:windows` runs the setup and starts the desktop app.

## Local development

```bash
npm i
npm run dev
```

Vite serves the browser dashboard on port `1420` with strict port handling. The Node config service is integrated into the Vite dev server for `/api/*`, dashboard YAML, and logo persistence.

Desktop development:

```bash
npm run tauri dev
```

On a new Windows PC:

```powershell
npm run dev:windows
```

If Node is not installed yet, invoke the setup script directly:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup-windows.ps1 -Dev
```

See [Config Service and Web Runtime](architecture/config-service.md) for `/api/*`, dashboard configuration, and feed persistence, and [Desktop Runtime and Tauri Commands](architecture/desktop-runtime.md) for the Rust shell and desktop commands.

## Verification

```bash
npm run check       # svelte-check + TypeScript
npm run lint        # Prettier check + ESLint
npm run test:unit   # Vitest
npm run test:rust   # cargo test --manifest-path src-tauri/Cargo.toml
npm test            # check + lint + frontend + Rust tests
```

The test suites and CI details are described in [Build, Test, and Release Workflows](workflows/build-test-release.md). CI runs on Ubuntu 24.04 with Node 24 and Rust stable; the Docker image runs Node 22 Alpine.

## Build, deploy, and release

- **Windows desktop:** `npm run tauri build` produces the Windows bundles locally. Pushing a `v*.*.*` tag runs `.github/workflows/release.yml`, which validates version metadata, builds macOS/Ubuntu/Windows assets, and publishes the draft GitHub release containing the Windows NSIS and MSI installers.
- **Portainer / Docker web:** `docker compose up -d --build`, then open `http://localhost:8080`. Docker Compose maps host port `8080` to container port `80` and mounts `./noc-config` to `/config`. The container runs the config service with `CONFIG_DIR=/config`, `STATIC_DIR=/app/dist`, and `PORT=80`, serving the built frontend and the API. Dashboard YAML and logo state persist in `noc-config/`.
- **Dashboard configuration:** boards, rotation, poll schedule, branding, and feeds are stored in `noc-config/dashboard.yaml`. The Settings panel and that file stay synchronized.

## Integrations and screens

The dashboard polls Cloudflare Worker data sources for NinjaRMM, Halo, Meraki, Peplink, UniFi, CIPP, Huntress, and Pax8 and renders five boards: `main` (four zone tiles plus now-playing media), `misc` (technician recognition and Google reviews), `area` (Halo site map), `watch` (RSS feeds), and `calendar` (Halo appointments or published calendar). Feed settings include `feeds.closedToday`, `feeds.reviews`, `feeds.rss`, and `feeds.calendarIcs`. Halo-backed map and calendar data need `HALO_BASE_URL`, `HALO_CLIENT_ID`, and `HALO_CLIENT_SECRET` on the config service (plus optional `HALO_TENANT`). The UI and board behavior are described in [Frontend Dashboard Architecture](architecture/frontend-dashboard.md).

## OpenWiki map

- [Config Service and Web Runtime](architecture/config-service.md) — Node config service, YAML/logo persistence, revision polling, remote feeds, environment variables, and container runtime.
- [Desktop Runtime and Tauri Commands](architecture/desktop-runtime.md) — Tauri shell, config and media commands, Windows platform support, and capabilities.
- [Frontend Dashboard Architecture](architecture/frontend-dashboard.md) — Svelte 5 stores, document model, boards, feeds, and responsive kiosk rendering.
- [Build, Test, and Release Workflows](workflows/build-test-release.md) — npm/Cargo commands, test suites, CI build, tagged release validation, and OpenSpec conventions.
- [Documentation Automation](workflows/docs-automation.md) — OpenWiki update workflow, OpenCode proxy, README synchronization, and documentation ownership.

`src/tests/README.md` documents the test dependency shield and safety net, and `openspec/` contains the spec-driven change configuration and specifications. OpenWiki pages are generated from the repository; see [Documentation Automation](workflows/docs-automation.md) for maintenance.
