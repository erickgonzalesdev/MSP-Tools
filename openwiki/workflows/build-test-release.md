---
type: workflow
title: Build, Test, and Release Workflows
description: npm and Rust verification commands, CI build and tagged release workflows, version validation, and OpenSpec change conventions.
tags: [workflow, build, test, release, ci, openspec]
verified:
  - by: openwiki/0.11.0
    at: 2026-12-25T18:24:18.176Z
sources:
  - id: openwiki-source-4d1d392666be6dfdd7a91a2e
    resource: repo://.github/workflows/release.yml
  - id: openwiki-source-7f4ca96c132c4dec9a7243fb
    resource: repo://.github/workflows/test-build.yml
  - id: openwiki-source-ca6cb4b1a14fd7969dfae3ec
    resource: repo://CHANGELOG.md
  - id: openwiki-source-38af7bdd34d817fbd3c29077
    resource: repo://openspec/config.yaml
  - id: openwiki-source-5b54a58d1b51cd490b0e7162
    resource: repo://package.json
  - id: openwiki-source-e22cac5d741a5ba9fad6573c
    resource: repo://scripts/setup-windows.ps1
  - id: openwiki-source-a7ba455b78ab3c9dc7f65d8b
    resource: repo://src/tests/README.md
  - id: openwiki-source-5e1b077422a94ae165e88e4e
    resource: repo://vite.config.ts
generated: { by: "pi", at: "2026-12-25T18:24:18.176Z" }
---

The repository uses npm/Vite for the Svelte frontend, Cargo for the Tauri backend, GitHub Actions for continuous verification, and a tag-driven release workflow that publishes installers only after validating every version source and the staged release assets.

## Local commands

`package.json` declares `packageManager: npm@11.16.0` and the app version `2.2.0`.

| Command | What it runs |
| --- | --- |
| `npm run dev` | Vite development server on port 1420 with strict port |
| `npm run build` | Vite production build |
| `npm run preview` | Serve the production build |
| `npm run check` | `svelte-check` plus TypeScript checking |
| `npm run lint` | Prettier check followed by ESLint |
| `npm run format` | Prettier write for the repository |
| `npm run test:unit` / `npm run test:watch` | Vitest once / watch mode |
| `npm run test:rust` | `cargo test --manifest-path src-tauri/Cargo.toml` |
| `npm run test:check` | `check` plus `lint` |
| `npm test` | `check`, `lint`, unit tests, and Rust tests |
| `npm run tauri` | Tauri CLI |
| `npm run setup:windows`, `dev:windows`, `build:windows` | PowerShell wrappers for Windows setup and development/build |

The Windows wrapper calls `scripts/setup-windows.ps1`, which checks for Rust, the MSVC build tools, WebView2, and Node, and can install the required prerequisites. See [Quickstart](../quickstart.md) for the first-run sequence.

## Test suites

- **Frontend:** Vitest with jsdom and the setup file `src/tests/setup.ts`. Tests live under `src/tests/unit` and `src/tests/integration` and cover document parsing, board and feed configuration, dashboard persistence, client/status filtering, NOC polling and critical alerts, poll scheduling, screen fitting, feed parsing, playback helpers, and zone display budgets. The project test guide is `src/tests/README.md`; `src/tests/DEPENDENCY_UPDATE_GUIDE.md` and `WALKTHROUGH.md` document upkeep.
- **Rust:** unit tests in `src-tauri/src` cover config path/read/write/logo/revision behavior, error serialization, and media/volume helpers. Run them with `npm run test:rust`.
- **GitHub Actions:** `.github/workflows/test-build.yml` runs `npm ci`, `npm run check`, `npm run lint`, `npm run test:unit`, `npm run test:rust`, and `npm run tauri build` on Ubuntu 24.04. It triggers on pushes to `main` touching `src/**`, `src-tauri/**`, `src/tests/**`, `package-lock.json`, `src-tauri/Cargo.lock`, or the workflow file; on pull requests; and via manual dispatch. Concurrency cancels older runs for the same ref.

## Release workflow

`.github/workflows/release.yml` is named `publish` and runs on tags matching `v*.*.*` or via `workflow_dispatch` with an existing release tag such as `v2.1.0`. It has three jobs:

1. **`validate-release`** (Ubuntu 24.04, contents read) resolves the tag and version, enforces the stable tag format `vMAJOR.MINOR.PATCH` (the error is `Release tag '$tag' must use the stable SemVer format vMAJOR.MINOR.PATCH.`), checks out the tag, and verifies that the version matches in `package.json`, `package-lock.json` (root and `packages[""]`), `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, and the `app` entry in `src-tauri/Cargo.lock`. Any mismatch emits an `::error file=...::Expected version ... found ...` annotation and fails the job. It also rejects tags whose GitHub release is already published; a draft release is allowed.
2. **`publish-tauri`** (matrix builds on macOS, Ubuntu 24.04, and Windows; fail-fast disabled) installs Node 24, npm dependencies, stable Rust (plus macOS targets), and Linux Tauri dependencies, then runs `tauri-apps/tauri-action@v1`. The action creates/updates a draft GitHub release named with the tag, uses the `CHANGELOG.md` link at that tag as its body, retries up to three times, and builds the platform bundles. The macOS matrix entry uses `--target aarch64-apple-darwin`; the Intel macOS entry is commented out.
3. **`publish-release`** (Ubuntu 24.04, contents write) verifies the draft release is not a prerelease, has exactly seven non-empty assets, and has one non-empty asset for each expected extension: `.dmg`, `.app.tar.gz`, `.AppImage`, `.deb`, `.rpm`, `.exe`, and `.msi`. It then publishes the release with `gh release edit "$RELEASE_TAG" --repo "$GITHUB_REPOSITORY" --draft=false --latest --verify-tag`.

`CHANGELOG.md` is the human-facing release record. The current Unreleased section notes the single main board and now-playing tile on the fitted board, while `2.2.0` (2026-12-22) records the fitted-zone display work, app naming, and Windows installer changes.

## OpenSpec change process

`openspec/config.yaml` configures the spec-driven workflow. Its context describes the project as recreating the single-file HTML NOC as Svelte 5 plus shadcn-svelte with a Tauri 2 Windows desktop app and a static web build served through Docker/nginx/Portainer. The configuration names the Worker data sources for network, tickets, security, and business zones and points to `reference/altec-noc-original.html`.

Rules in that config require proposals to focus on one zone or feature and state out-of-scope work; specs to use `WHEN`/`THEN` requirements and cite the original HTML; tasks to be small reviewable chunks; and designs to prefer Svelte 5 runes and shadcn, noting Tauri-versus-web differences. OpenSpec specifications live under `openspec/specs`, with change folders under `openspec/changes`.

## Related pages

- [Config Service and Web Runtime](../architecture/config-service.md)
- [Desktop Runtime and Tauri Commands](../architecture/desktop-runtime.md)
- [Frontend Dashboard Architecture](../architecture/frontend-dashboard.md)
- [Documentation Automation](docs-automation.md)
- [Quickstart](../quickstart.md)
