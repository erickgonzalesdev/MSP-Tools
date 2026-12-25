---
type: workflow
title: Documentation Automation
description: OpenWiki update workflow, local OpenCode proxy, README synchronization, generated-document ownership, and required repository setup.
tags: [workflow, documentation, openwiki, ci, readme]
verified:
  - by: openwiki/0.11.0
    at: 2026-12-25T18:24:18.176Z
sources:
  - id: openwiki-source-3ab6f2de5f356adde809df23
    resource: repo://.github/scripts/opencode-proxy.mjs
  - id: openwiki-source-96afe2ef6eda46c93d604501
    resource: repo://.github/scripts/update-readme.mjs
  - id: openwiki-source-6d4b4e707b8d60b6ccfa3425
    resource: repo://.github/workflows/openwiki-update.yml
  - id: openwiki-source-8037e2358a2c4f9b2c722a11
    resource: repo://AGENTS.md
  - id: openwiki-source-23775c3de52f3ab95a13cb8b
    resource: repo://README.md
generated: { by: "pi", at: "2026-12-25T18:24:18.176Z" }
---

Documentation upkeep is automated by `.github/workflows/openwiki-update.yml`. The workflow runs OpenWiki against the current repository, synchronizes `README.md`, and opens a pull request with the generated changes; it never merges automatically and never edits `main` directly.

## Update workflow

The workflow is named `OpenWiki Update` and runs on:

- pushes to `main` when a path outside generated documentation changes;
- a daily schedule at `08:00 UTC` (`0 8 * * *`);
- manual `workflow_dispatch`.

The push trigger ignores `openwiki/**`, `README.md`, `AGENTS.md`, `CLAUDE.md`, the workflow file itself, and `.github/scripts/**`. Concurrency uses the `openwiki-update` group with `cancel-in-progress: false`, so an in-progress documentation run is not cancelled. Permissions are `contents: write` and `pull-requests: write`.

The `update` job runs on Ubuntu with these steps:

1. **Checkout** the repository with `fetch-depth: 0`. Full history lets `openwiki code --update` diff the current `HEAD` against the commit it last documented.
2. Set up **Node.js 22** and install `openwiki@0.11.0`, `mermaid@11.16.0`, and `jsdom@29.1.1` globally. Mermaid and jsdom provide diagram and DOM validation.
3. **Update OpenWiki and README** in step `docs` with `continue-on-error: true`. It starts the local OpenCode proxy, waits for its health endpoint, runs `openwiki code --update --print "Update the wiki for the repository's current state. Revise existing pages where accurate, focus on changes since the last update, and submit the plan promptly."`, and then runs `node .github/scripts/update-readme.mjs` only if OpenWiki succeeds. The step uses the `openai-compatible` provider pointed at `http://127.0.0.1:43123/v1`, model `deepseek-v4.1-flash`, low reasoning effort (`OPENWIKI_REASONING_EFFORT=low`, with reasoning-effort support enabled), and page concurrency `3`. Its API key is `secrets.OPENCODE_API_KEY`.
4. **Remove transient state** by deleting `openwiki/.run.json` whenever the job is not cancelled.
5. Collect the paths that exist from `openwiki`, `README.md`, `AGENTS.md`, `.github/workflows/openwiki-update.yml`, and `CLAUDE.md` into the step output used for staging.
6. **Create a pull request** with `peter-evans/create-pull-request@v7` on branch `openwiki/update`, commit/title `docs: update OpenWiki and README`, and an automated body. The PR includes the collected paths, opens or updates the single update branch, and does not auto-merge.
7. **Annotate** the PR URL with a notice.
8. **Propagate documentation failure** at the end when the `docs` step failed.

Because the documentation step uses `continue-on-error`, a failed OpenWiki or README step still reaches cleanup and PR creation. The PR body records the step outcome and explicitly preserves only pages completed before the failure; the final step then marks the workflow run failed. Merging such a PR establishes that partial progress as the baseline for the next update.

## Local OpenCode proxy

`.github/scripts/opencode-proxy.mjs` is a small HTTP proxy that forwards requests to `https://opencode.ai/inference/go/openai/v1`. OpenCode Go requires an `x-opencode-session` header on chat requests, which OpenWiki's OpenAI-compatible provider cannot set, so the proxy injects it. The script carries a `shortcut:` note to remove the proxy once OpenWiki supports custom headers.

- It listens on `127.0.0.1` at `OPENCODE_PROXY_PORT` or default `43123`.
- `OPENCODE_SESSION_ID` supplies the session value; otherwise it generates a random UUID.
- `GET /health` returns `ok` for workflow readiness checks.
- Requests to `/v1/...` have the `/v1` prefix stripped before forwarding upstream. The proxy forwards the authorization and content-type headers, adds the session and OpenWiki user-agent, logs start/status/timing, and returns a JSON 502 on request failures.

## README synchronization

`.github/scripts/update-readme.mjs` rewrites the root `README.md` from the current repository documentation and configuration. It requires `OPENAI_COMPATIBLE_BASE_URL` and `OPENAI_COMPATIBLE_API_KEY`, and uses `OPENWIKI_MODEL_ID` (default `deepseek-v4.1-flash`).

The script collects all Markdown under `openwiki/` except nested `index.md` files (the root `openwiki/index.md` is included), strips frontmatter from Markdown sources, and adds `src/tests/README.md`, `openspec/README.md`, `openspec/changes/README.md`, the CI/release/OpenWiki workflows, `package.json`, `src-tauri/tauri.conf.json`, `Dockerfile`, `docker-compose.yml`, and `openspec/config.yaml`. It sends the current README and these sources to a chat-completions request with temperature `0.1` and `stream: false`, using a system prompt that requires an accurate orientation to the project, real commands/ports/toolchains, integration configuration, release and documentation automation facts, and a Documentation section linking every OpenWiki page plus the test and OpenSpec READMEs.

The response is unwrapped from an optional Markdown fence, then validated. The script rejects output that does not start with `# Altec Network Operations Center`, rejects broken relative links, and requires every listed OpenWiki path to appear exactly once. It writes the README only when the validated result differs from the current file; otherwise it reports `README.md up to date`.

## Ownership and required setup

- `openwiki/` is generated from repository evidence. Treat source code and tests as authoritative. Do not hand-edit generated OpenWiki pages unless explicitly asked; update source/docs and let OpenWiki regenerate.
- `AGENTS.md` is the just-in-time OpenWiki guidance for coding agents. It describes retrieval as optional context rather than required startup reading and points agents to source/tests.
- `README.md` is synchronized by `.github/scripts/update-readme.mjs`; the workflow runs that script after a successful OpenWiki update.
- The repository needs the `OPENCODE_API_KEY` Actions secret and workflow permissions to write contents and pull requests. GitHub must allow GitHub Actions to create pull requests with `GITHUB_TOKEN` for the `create-pull-request` step to open `openwiki/update`.
- `openwiki/.run.json` is transient run state and is removed before the PR step.

## Related pages

- [Build, Test, and Release Workflows](build-test-release.md)
- [Quickstart](../quickstart.md)
