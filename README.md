# Altec Network Operations Center

Custom MSP NOC dashboard built on the [tauri2-svelte5-shadcn](https://github.com/alysonhower/tauri2-svelte5-shadcn) template.

## Goal

Recreate the existing single-file HTML dashboard as a proper Svelte 5 + shadcn application that can run:

- As a **Windows desktop installable** (via Tauri)
- As a **web app** served from Portainer (static Svelte build)

## Reference

The original working dashboard is in `reference/altec-noc-original.html`. It polls Cloudflare Workers for NinjaRMM, HaloPSA, Meraki, Peplink, UniFi, CIPP, Huntress, and Pax8 and renders four zones (Network, Tickets & SLA, Security, Business).

## OpenSpec

This repo uses [OpenSpec](https://github.com/Fission-AI/OpenSpec) for spec-driven development. See `openspec/` for the config, living specs, and change proposals. Run `openspec init` once in the repo to wire up your AI coding assistant.

## Dev

```bash
npm i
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

Then open `http://localhost:8080`.

## Template origin

Forked from https://github.com/alysonhower/tauri2-svelte5-shadcn
