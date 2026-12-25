---
type: architecture
title: Desktop Runtime and Tauri Commands
description: Tauri 2 shell, Rust invoke commands, desktop config persistence, Spotify now-playing backends, and Windows build-tool setup.
tags: [architecture, tauri, rust, desktop, spotify, windows]
verified:
  - by: openwiki/0.11.0
    at: 2026-12-25T18:24:18.176Z
sources:
  - id: openwiki-source-e22cac5d741a5ba9fad6573c
    resource: repo://scripts/setup-windows.ps1
  - id: openwiki-source-00ff4b2512b6dbfa268cbfa4
    resource: repo://src-tauri/capabilities/default.json
  - id: openwiki-source-809d1bf41e1252e1dc65079f
    resource: repo://src-tauri/src/commands/config.rs
  - id: openwiki-source-2dacfffaeb40eac4fce37c9d
    resource: repo://src-tauri/src/commands/default.rs
  - id: openwiki-source-c53ea656d7469d4852e8f203
    resource: repo://src-tauri/src/commands/errors.rs
  - id: openwiki-source-8fb4609cef6e3bffc73c48ee
    resource: repo://src-tauri/src/lib.rs
  - id: openwiki-source-298f2b89c4c939ec7c118551
    resource: repo://src-tauri/src/media/linux.rs
  - id: openwiki-source-a2865841f7c64da5422f1bc2
    resource: repo://src-tauri/src/media/mod.rs
  - id: openwiki-source-878885e916e83355fee474f3
    resource: repo://src-tauri/src/media/other.rs
  - id: openwiki-source-6a6a172421a18432c89c2d87
    resource: repo://src-tauri/src/media/select.rs
  - id: openwiki-source-f86cd1be350eaa06b379bfa1
    resource: repo://src-tauri/src/media/windows.rs
  - id: openwiki-source-0abfee918aaf0d7e3ea712fc
    resource: repo://src-tauri/tauri.conf.json
  - id: openwiki-source-dbb05383f9aa50bae99d6e02
    resource: repo://src/lib/media/playback.ts
generated: { by: "pi", at: "2026-12-25T18:24:18.176Z" }
---

The desktop app is a Tauri 2 shell around the same Svelte frontend built for the browser. `src-tauri/src/lib.rs` registers the Rust command handler, and the frontend reaches those commands through `@tauri-apps/api/core` when `window.__TAURI_INTERNALS__` is present. Desktop configuration uses the operating system's app-config directory rather than the web service's `noc-config` folder.

## Tauri configuration

`src-tauri/tauri.conf.json` defines product name `Altec NOC`, version `2.2.0`, identifier `com.tauri2-svelte5-shadcn.dev`, and a single `1400x900` resizable window titled `Altec Network Operations Center`. The frontend build is `../dist`; development loads `http://localhost:1420` via `npm run dev` and production runs `npm run build` before packaging. Bundle targets are `all`, with PNG, ICNS, and ICO icons under `src-tauri/icons`. CSP is currently disabled (`csp: null`). `src-tauri/capabilities/default.json` enables `core:default` permissions for the `main` window. `src-tauri/src/main.rs` only calls `app_lib::run`.

`src-tauri/Cargo.toml` requires Rust `1.77.2` and uses Tauri `2.11.2`, `thiserror` `2.0.18`, `serde`, `serde_json`, and `tauri-plugin-log` (debug logging is registered in `lib.rs` only when `cfg!(debug_assertions)`). Linux media support adds `zbus` `5.12.0`; Windows adds the `windows` `0.61.3` crates for media control and Core Audio.

## Command surface

`lib.rs` registers these commands in `tauri::generate_handler!`: `read`, `write`, `now_playing`, `media_control`, `media_volume`, `config_read`, `config_write`, `config_revision`, `config_logo_read`, and `config_logo_write`.

### Desktop configuration

`src-tauri/src/commands/config.rs` resolves `app.path().app_config_dir()`, creates it if missing, and stores `dashboard.yaml` and `logo.png` there.

| Command | Behavior |
| --- | --- |
| `config_read` | Returns `dashboard.yaml` text, or `None` when absent. |
| `config_write(contents)` | Writes the supplied YAML text directly to `dashboard.yaml`. |
| `config_revision` | Returns `<yaml stamp>:<logo stamp>`, each `<mtime-millis>:<byte-size>` or `missing`, for polling. |
| `config_logo_read` | Returns `{ bytesBase64, contentType: "image/png" }`, or `None`. |
| `config_logo_write(logo)` | With `None`, deletes the logo; with a payload, decodes base64, enforces a 200,000-byte limit, and writes `logo.png`. |

The YAML validation implemented in the Node config store is not duplicated in `config_write`; the frontend uses the same `ConfigBackend` interface for both web and desktop, with the Tauri backend invoking these commands ([`config-store.mjs`](../../server/config-store.mjs), [`configBackend.ts`](../../src/lib/dashboard/configBackend.ts)).

### Generic file commands

`src-tauri/src/commands/default.rs` exposes `read(path)` and `write(path, contents)` using `std::fs`. `read` returns a UTF-8 string error when the file is not valid UTF-8; `write` overwrites the target. Rust unit tests cover round-trip reads, overwrites, empty content, Unicode, missing files, and invalid UTF-8.

Errors are the `thiserror` enum in `src-tauri/src/commands/errors.rs`. Its serialized shape is `{ "name": "io" | "fromUtf8Error", "message": "..." }`, and tests assert the two-field shape and both error names.

## Now-playing and Spotify control

`src-tauri/src/media/mod.rs` defines the serialized `NowPlaying` payload (`available`, `title`, `artist`, `status`, `volume`) and status values `playing`, `paused`, `stopped`, and `idle`. Volume is converted between a `0.0..1.0` fraction and a `0..100` integer. The `now_playing` command calls the platform snapshot; `media_control` parses `previous`, `play`, `pause`, or `next`; `media_volume` clamps the percentage before forwarding. Snapshot errors fall back to an idle payload, while control and volume errors return strings.

Platform implementations are selected at compile time:

- **Linux (`src-tauri/src/media/linux.rs`):** uses MPRIS over D-Bus through `zbus`. It lists names on `org.freedesktop.DBus`, keeps `org.mpris.MediaPlayer2.*` players, reads `PlaybackStatus`, `Metadata` (`xesam:title`, `xesam:artist`), and `Volume` from `org.mpris.MediaPlayer2.Player`, calls `Previous`/`Play`/`Pause`/`Next`, and sets the player `Volume` property.
- **Windows (`src-tauri/src/media/windows.rs`):** uses `GlobalSystemMediaTransportControlsSessionManager` to find a Spotify session, reads title, artist, playback status, and volume, and sends `TrySkipPreviousAsync`, `TryPlayAsync`, `TryPauseAsync`, or `TrySkipNextAsync`. Volume is set on the Spotify audio session when present, otherwise on the default render endpoint; reads fall back to the endpoint when the session volume cannot be read.
- **Other targets (`src-tauri/src/media/other.rs`):** return an idle snapshot and return errors for control and volume, explaining that Spotify control is unavailable on that desktop build.

`src-tauri/src/media/select.rs` centralizes Spotify session selection: it matches session IDs containing `spotify` case-insensitively and prefers a playing session, then the first Spotify session. Tests cover empty/non-Spotify lists and playing-session preference.

The frontend bridge in `src/lib/media/playback.ts` exposes `desktopMediaAvailable()`, `readNowPlaying()`, `sendMediaAction()`, and `setMediaVolume()`; the last clamps values to `0..100`. `NowPlaying.svelte` polls roughly once per second and renders previous/play-pause/next and volume controls only in the desktop shell.

## Windows toolchain setup

`scripts/setup-windows.ps1` is invoked by `npm run setup:windows`, `npm run dev:windows`, and `npm run build:windows`. It refuses non-Windows hosts, removes stale `windows-gnu` Rust entries from the current `PATH`, ensures Node.js LTS, Rustup with the `stable-x86_64-pc-windows-msvc` toolchain, and the Visual Studio 2022 C++ build tools via `winget`. If the MSVC linker is missing, it relaunches itself with administrator rights to install the build tools. It then runs `npm install` and optionally starts `npm run tauri dev` (`-Dev`) or `npm run tauri build` (`-Build`). The script preserves the user's Rust MSVC toolchain path and cleans GNU toolchain entries from persisted `PATH` scopes.

## Testing and related pages

`cargo test --manifest-path src-tauri/Cargo.toml` (wrapped by `npm run test:rust`) runs the command, error, platform-selection, and media conversion tests. See [Build, Test, and Release Workflows](../workflows/build-test-release.md) for CI and packaging, [Config Service and Web Runtime](config-service.md) for the browser counterpart, and [Frontend Dashboard Architecture](frontend-dashboard.md) for UI usage.
