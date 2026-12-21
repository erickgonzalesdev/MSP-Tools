# Tasks: Dashboard shell

## 1. Page catalog and routing

- [x] 1.1 Add built-in classic and wallboard page definitions and verify a unit test loads both page ids and their default tiles
- [x] 1.2 Add hash navigation between `#/classic` and `#/wallboard` and verify the classic page is the default when the hash is empty
- [x] 1.3 Render the wallboard KPI tiles from the existing NOC store and verify the page shows live Network, Tickets, Security, and Business counts

## 2. Branding

- [x] 2.1 Add a branding store for logo and theme colors and verify a unit test applies saved colors to the document theme variables
- [x] 2.2 Add header logo display and a branding panel for logo upload and color fields and verify an uploaded logo appears in the header
- [x] 2.3 Reject an oversized logo file and verify the previous logo stays in place

## 3. Edit mode and persistence

- [x] 3.1 Add edit mode controls to hide, show, and reorder tiles on the current page and verify view mode reflects the new visibility and order
- [x] 3.2 Persist branding and layouts in localStorage and verify a reload restores the saved tile order
- [x] 3.3 Add JSON export and import and verify importing an exported file restores branding and layouts
- [x] 3.4 Hide edit controls in kiosk mode and verify the active page still fills the screen

## 4. Integration

- [x] 4.1 Verify the classic page still shows the four live zones, client filters, and 60-second polling
- [x] 4.2 Verify `npm run tauri dev` and the static web build both open the classic page, the wallboard page, and saved branding
- [x] 4.3 Run `npm run check` and `npm run test:unit` and verify both succeed

## Workflow follow-up

- Archive the change after review, and sync the living dashboard spec.
