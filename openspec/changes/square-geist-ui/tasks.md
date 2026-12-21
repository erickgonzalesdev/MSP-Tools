# Tasks: Square UI and Geist fonts

## 1. Square surfaces

- [x] 1.1 Set `--radius`, `--radius-sm`, `--radius-md`, `--radius-lg`, and `--radius-xl` to `0` in `src/app.css` and verify the built stylesheet contains those zero values
- [x] 1.2 Remove `rounded`, `rounded-md`, `rounded-lg`, and `rounded-xl` from shadcn card, button, and input styles and verify a search of those files finds no remaining rounded class
- [x] 1.3 Remove rounded classes from zone cards, list rows, wallboard tiles, the branding panel, color and file inputs, the logo frame, and edit rows and verify a search of the dashboard components finds no remaining rounded class

## 2. Geist fonts

- [x] 2.1 Add Geist Sans and Geist Mono font files and their license under `public/fonts/` and verify those files are present
- [x] 2.2 Declare the fonts in `src/app.css` with root URLs, set dashboard text to Geist Sans, and map monospace text to Geist Mono and verify the production build output includes the font files
- [x] 2.3 Verify classic and wallboard text computes to Geist with no external font host required

## 3. Integration

- [x] 3.1 Verify classic, wallboard, branding, and edit mode show square surfaces and Geist text, and that page switching, filters, branding, and tile order still work
- [x] 3.2 Verify the static web build and `npm run tauri dev` both show the square Geist dashboard
- [x] 3.3 Run `npm run check` and `npm run test:unit` and verify both succeed

## Workflow follow-up

- Archive the change after review.
- Repair the living dashboard spec before archiving later dashboard changes, if that spec is still missing its Purpose section.
