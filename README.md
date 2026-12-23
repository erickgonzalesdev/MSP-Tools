# Altec Network Operations Center

Custom MSP NOC dashboard built on the [tauri2-svelte5-shadcn](https://github.com/alysonhower/tauri2-svelte5-shadcn) template.

## Goal

Recreate the existing single-file HTML dashboard as a proper Svelte 5 + shadcn application that can run:

- As a **Windows desktop installable** (via Tauri)
- As a **web app** served from Portainer (static Svelte build)

## Reference

The original working dashboard is in `reference/altec-noc-original.html`. It polls Cloudflare Workers for NinjaRMM, HaloPSA, Meraki, Peplink, UniFi, CIPP, Huntress, and Pax8 and renders four zones (Network, Tickets & SLA, Security, Business). A Misc screen shows technician recognition and Google reviews when those feed URLs are set in Settings or `dashboard.yaml`.

## OpenSpec

This repo uses [OpenSpec](https://github.com/Fission-AI/OpenSpec) for spec-driven development. See `openspec/` for the config, living specs, and change proposals. Run `openspec init` once in the repo to wire up your AI coding assistant.

## Dev

On a new Windows PC, run this from the repo. It installs Node.js, the MSVC Rust toolchain, and the Visual C++ build tools when they are missing, puts that compiler ahead of any GNU Rust install, installs npm packages, and starts the desktop app.

```powershell
npm run dev:windows
```

If Node.js is not installed yet, run the same script directly:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup-windows.ps1 -Dev
```

Browser-only work does not need the Windows compiler:

```bash
npm i
npm run dev
```

The desktop window still uses:

```bash
npm run tauri dev
```

## Windows installable

The desktop window title is Altec Network Operations Center. A `v*.*.*` tag runs `.github/workflows/release.yml`, which builds the Windows NSIS setup executable and MSI and publishes them on the GitHub release with the other platform installers.

Local Windows build:

```bash
npm run tauri build
```

## Portainer (web)

```bash
docker compose up -d --build
```

Then open `http://localhost:8080`. Wall settings are saved in `noc-config/dashboard.yaml`, which Docker Compose mounts into the container. The Settings panel and that file stay in sync.

The header board menu comes from the `boards` list in `dashboard.yaml`. Feeds reads the URLs in `feeds.rss`, which starts with the MSP subreddit at `https://www.reddit.com/r/msp`. Reddit no longer serves `r/msp/.rss`, so the config service loads that subreddit through a feed reader. Map plots Halo sites when the config service has `HALO_BASE_URL`, `HALO_CLIENT_ID`, and `HALO_CLIENT_SECRET`, and it lists client outages, warnings, overdue tickets, and incidents from the live board. Calendar uses Halo appointments with those same settings, or the published calendar link in `feeds.calendarIcs`.

## Template origin

Forked from https://github.com/alysonhower/tauri2-svelte5-shadcn
