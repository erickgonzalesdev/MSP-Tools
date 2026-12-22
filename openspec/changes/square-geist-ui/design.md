# Design: Square UI and Geist fonts

## Context

See `proposal.md` for motivation and `specs/dashboard-appearance/spec.md` for the behavior. The live app is `NocDashboard.svelte` and its dashboard components. `src/app.css` sets `--radius: 0.625rem` and derives `--radius-sm`, `--radius-md`, `--radius-lg`, and `--radius-xl` from it. Cards, buttons, inputs, list rows, wallboard tiles, the branding panel, and the logo frame use `rounded-*` classes. No font family is set, and Geist is not in the repo or the dependency list. The web build is static files behind nginx, and the desktop build is a Tauri webview. Neither target should need a network font host.

## Goals / Non-Goals

**Goals:**

- Make every app-drawn dashboard surface square, including the shared shadcn controls.
- Render all dashboard text in self-hosted Geist on both targets.
- Keep the current page, data, branding, and edit behavior.

**Non-Goals:**

- Changing layout, spacing, colors, or branding rules.
- Restyling the OS window frame or the native color-picker dialog.
- Replacing the unused HelloWorld template component except insofar as global styles already apply to it.

## Decisions

### Zero every radius token, and remove the rounded classes

Set `--radius`, `--radius-sm`, `--radius-md`, `--radius-lg`, and `--radius-xl` to `0`. Also remove `rounded`, `rounded-md`, `rounded-lg`, and `rounded-xl` from dashboard and shadcn surfaces. Setting only `--radius: 0` is not enough: `--radius-xl` is `calc(var(--radius) + 4px)`, so cards and wallboard tiles would stay slightly rounded. Bare `rounded` can also ignore the theme token.

Alternative considered: override `border-radius` globally with `* { border-radius: 0 }`. Rejected because it hides leftover `rounded-*` classes and makes the next component copy the old style back in.

### Self-host Geist Sans and Geist Mono

Add the Geist Sans and Geist Mono font files under `public/fonts/`, declare them with `@font-face` in `src/app.css` using root URLs, and set the document font to Geist Sans. Root URLs are required because this Vite dev server injects imported CSS without rewriting relative font paths. Map the monospace theme font to Geist Mono so any later mono text stays in the Geist family. Include the font license with the files. Vite bundles those assets into both the Tauri build and the static web build.

Alternative considered: the `geist` npm package or a font CDN. The package is aimed at Next.js, and a CDN fails offline and inside a locked-down Tauri or Portainer network. Fontsource would also self-host, but vendored files keep the font choice explicit and avoid a new runtime dependency.

Weights to ship: the variable fonts, or at least regular, medium, and semibold, which the current headings, labels, and values already use.

### Global styles, not per-component font classes

Apply Geist on `body` and on form controls so buttons, inputs, and native file fields inherit it. Do not add a font class to each dashboard component.

Tauri vs web: both targets load the same CSS and bundled font files. There is no Tauri font command and no web-only font link in `index.html`.

## Risks / Trade-offs

- [A leftover `rounded-*` class keeps one control rounded] → Search the dashboard and shadcn files after the edit, and check classic, wallboard, branding, and edit mode in the browser.
- [Font files missing from the production bundle] → Confirm the built assets include the font files and that computed style reports Geist with the network font host blocked.
- [Variable font unsupported on an old webview] → Tauri's Windows target is Chromium; ship woff2, which that webview and current browsers support.
- [Native controls still look rounded] → Square the app-styled inputs. The OS color dialog is outside the app and stays as the system draws it.

## Migration Plan

- No data migration. Saved branding and layouts stay valid.
- Rollback is reverting this change; radius tokens and the previous system font return together.

## Open Questions

None. Square app surfaces, self-hosted Geist, and unchanged dashboard behavior are decided for this change.
