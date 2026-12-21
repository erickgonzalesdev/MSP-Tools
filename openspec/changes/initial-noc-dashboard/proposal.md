# Proposal: Initial Altec NOC Dashboard

## Why

We need a proper Svelte 5 + shadcn dashboard that replaces the single-file HTML NOC. The coding assistant should be able to implement the first usable version from this change.

## What changes

- Wire the four zones (Network, Tickets & SLA, Security, Business) to live data from the existing Cloudflare Workers
- Parse the real response shapes from each endpoint
- Apply org aliases and inactive-client filtering (see reference HTML)
- Render kiosk-friendly stat cards and device/ticket lists
- Keep the same 60s poll interval
- Support both Tauri desktop and the static web build

## Out of scope

- Auth / login
- Writing data back to any system
- Replacing the Cloudflare Workers
- Pixel-perfect clone of every CSS detail in the HTML (functionality first)

## Success

A wallboard-ready view that shows live counts and lists for all four zones, filterable, and running as both a Windows installable and a Portainer-served web app.
