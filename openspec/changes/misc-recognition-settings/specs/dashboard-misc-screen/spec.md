# Dashboard Misc screen

## Purpose

Adds a fitted Misc wall beside the main operations board, with a header switch and optional timed rotation between the two screens.

## ADDED Requirements

### Requirement: Misc uses the fitted wall layout

The dashboard SHALL provide a Misc screen that uses the same fitted wall layout as the main board. The Misc screen SHALL show the technician recognition widget and the Google reviews widget.

#### Scenario: Misc fills the wall

- **WHEN** the operator opens Misc on the fitted wall layout
- **THEN** the technician recognition widget and the Google reviews widget are visible and fill that screen

#### Scenario: Main board stays the operations wall

- **WHEN** the main board is showing
- **THEN** the four operations zones remain on that screen

### Requirement: Header button switches screens

The dashboard SHALL provide a header button that switches between the main board and Misc. A new Google review SHALL NOT change the screen that is already showing.

#### Scenario: Operator opens Misc

- **WHEN** the main board is showing and the operator presses the screen button
- **THEN** the Misc screen is shown

#### Scenario: New review leaves the current screen in place

- **WHEN** the main board is showing and a new Google review arrives
- **THEN** the main board stays on screen

### Requirement: Rotation interval is configurable

The dashboard SHALL let the operator turn screen rotation on or off and set the rotation interval in Settings and in `dashboard.yaml`. Rotation SHALL start off. When rotation is turned on and no interval has been saved, the interval SHALL be 60 seconds.

#### Scenario: Fresh wall does not rotate

- **WHEN** the dashboard starts with default settings
- **THEN** the main board stays on screen and does not rotate to Misc

#### Scenario: Saved interval rotates the wall

- **WHEN** rotation is on and the saved interval elapses
- **THEN** the wall switches to the other screen

#### Scenario: Custom interval is saved

- **WHEN** the operator sets the rotation interval to 120 seconds and saves Settings
- **THEN** `dashboard.yaml` stores 120 seconds and the wall uses that interval

### Requirement: Manual switch restarts the rotation timer

When rotation is on and the operator switches screens with the header button, the dashboard SHALL show the chosen screen and SHALL restart the rotation timer.

#### Scenario: Manual switch during rotation

- **WHEN** rotation is on and the operator switches to Misc
- **THEN** Misc stays on screen until the saved interval elapses again
