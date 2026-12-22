# Dashboard appearance

## Purpose

Defines the dashboard's visual treatment so every app-drawn surface is square and every piece of dashboard text uses Geist.

## ADDED Requirements

### Requirement: Square dashboard surfaces

The dashboard SHALL draw its cards, buttons, inputs, filter chips, list rows, KPI tiles, branding panel, and logo frame with square corners. App-drawn focus rings and borders on those surfaces SHALL also be square.

#### Scenario: Classic page surfaces are square

- **WHEN** the operator views the classic dashboard page
- **THEN** zone cards, stat boxes, list rows, buttons, and filter chips have square corners

#### Scenario: Wallboard tiles are square

- **WHEN** the operator views the wallboard page
- **THEN** each KPI tile has square corners

#### Scenario: Branding and edit controls are square

- **WHEN** the operator opens branding or edit mode
- **THEN** the branding panel, color fields, file inputs, logo frame, and edit rows have square corners

### Requirement: Geist for all dashboard text

The dashboard SHALL render all visible text in Geist, including headings, labels, values, lists, buttons, and inputs. The dashboard SHALL load those font files from the application itself so the Tauri app and the static web build can show Geist without a font CDN.

#### Scenario: Classic page text uses Geist

- **WHEN** the classic dashboard page has finished loading
- **THEN** the page title, zone text, lists, and controls are rendered in Geist

#### Scenario: Wallboard text uses Geist

- **WHEN** the operator opens the wallboard page
- **THEN** tile labels and KPI values are rendered in Geist

#### Scenario: Fonts do not depend on a remote host

- **WHEN** the dashboard runs with no access to an external font host
- **THEN** visible text is still rendered in Geist

### Requirement: Appearance change leaves dashboard behavior intact

Changing corners and fonts SHALL leave page navigation, live zone data, client filters, branding, layout editing, and kiosk mode working as they do today.

#### Scenario: Existing dashboard behavior still works

- **WHEN** the operator switches pages, filters a client, changes branding, or edits tile order after the appearance change
- **THEN** those actions still update the dashboard the same way they did before
