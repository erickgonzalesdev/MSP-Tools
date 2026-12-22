# Tasks: Logo size and placement

## 1. Save logo placement

- [ ] 1.1 Add `logoPlacement` of `start` or `center` to branding defaults, and parse a missing or unknown value as `start`. Verify a unit test that an older document without the field still loads and uses `start`.
- [ ] 1.2 Include `logoPlacement` in Export JSON and Import JSON. Verify a unit test that a document with `center` exports and imports back as `center`.
- [ ] 1.3 Add a Branding control for beside the title and the middle of the top bar, and save the choice through the dashboard store. Verify the saved value is still present after reload in the same browser.

## 2. Draw the larger logo

- [ ] 2.1 Replace the 40×40 header mark with a max-height logo that keeps its aspect ratio, about 64px on a laptop header and about 96px on the wall layout. Verify the rendered logo height is greater than 40px on both layouts and that a wide image is not forced into a square.
- [ ] 2.2 Render `start` beside the title and `center` in the middle of the header on classic and wallboard, and let the logo wrap before it covers the page buttons. Verify both placements on a laptop window and on the wall layout.

## 3. Integration

- [ ] 3.1 Verify clear logo still removes the image, the 200 KB limit still rejects a larger file, and title, filters, and kiosk remain usable with either placement.
- [ ] 3.2 Run `npm run check` and `npm run test:unit` and verify both succeed.

## Workflow follow-up

- Archive the change after review.
- Leave the unarchived branding delta in place unless a separate archive pass is requested.
