# OpenSpec

This project uses [OpenSpec](https://github.com/Fission-AI/OpenSpec) for spec-driven development.

## Structure

- `config.yaml` — project context and rules injected into AI workflows
- `specs/` — living specifications (current system behavior)
- `changes/` — in-progress change proposals

## Usage with your coding assistant

1. Install the OpenSpec CLI (once):
   ```bash
   npm install -g @fission-ai/openspec@latest
   ```
2. From the repo root:
   ```bash
   openspec init
   ```
   Choose your AI tool(s) when prompted. This installs the workflow skills/commands.
3. In your assistant, use the OpenSpec slash commands (e.g. `/opsx:propose`, `/opsx:apply`) or just describe a change — the assistant will read `openspec/`.

The initial dashboard spec is in `specs/dashboard/spec.md`.
