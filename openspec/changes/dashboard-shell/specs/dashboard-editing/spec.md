# Dashboard editing

## Purpose

Lets an operator rearrange a dashboard page in the browser and keep that layout on the same browser for later wallboard use.

## ADDED Requirements

### Requirement: Edit mode

The dashboard SHALL provide an edit mode in which the operator can hide, show, and reorder the tiles on the current page.

#### Scenario: Hide a tile

- **WHEN** the operator hides a tile in edit mode and returns to view mode
- **THEN** that tile is not shown on the page

#### Scenario: Reorder tiles

- **WHEN** the operator changes the order of tiles in edit mode
- **THEN** view mode shows the tiles in the new order

### Requirement: Local persistence

The dashboard SHALL save branding and layout edits in the browser so they remain after a reload on that browser.

#### Scenario: Layout survives reload

- **WHEN** the operator saves a layout change and reloads the dashboard in the same browser
- **THEN** the saved tile visibility and order are restored

### Requirement: Export and import

The dashboard SHALL export the saved branding and layouts as JSON and SHALL import a previously exported JSON file.

#### Scenario: Import restores a board

- **WHEN** the operator imports a JSON file exported from another browser
- **THEN** the imported branding and layouts replace the current saved board
