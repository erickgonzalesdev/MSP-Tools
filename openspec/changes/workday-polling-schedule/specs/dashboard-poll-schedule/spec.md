# Dashboard poll schedule

## Purpose

Lets operators set the workday window in the app so the board pulls live data only during those hours and keeps the last snapshot visible outside them.

## ADDED Requirements

### Requirement: Workday window is set in the app

The dashboard SHALL let the operator set the polling start time, end time, days of the week, and timezone. Those values SHALL be saved with the dashboard and included in Export JSON and Import JSON.

#### Scenario: Saved hours survive reload

- **WHEN** the operator saves a workday window and reloads the dashboard in that browser
- **THEN** the board uses the saved start time, end time, days, and timezone

### Requirement: No saved schedule keeps continuous polling

When no workday schedule is saved, the dashboard SHALL poll every 60 seconds unless polling is paused.

#### Scenario: Fresh board polls all day

- **WHEN** the dashboard has no saved workday schedule and polling is not paused
- **THEN** the board requests fresh zone data every 60 seconds

### Requirement: Polling runs only inside the saved window

When a workday schedule is saved, the dashboard SHALL poll every 60 seconds only while the current time is inside that window.

#### Scenario: Inside the workday

- **WHEN** a schedule is saved and the current time is inside the workday window
- **THEN** the board requests fresh zone data every 60 seconds

#### Scenario: Outside the workday the last snapshot stays

- **WHEN** a schedule is saved and the current time is outside the workday window
- **THEN** the board stops requesting zone data and keeps showing the last snapshot

### Requirement: Header shows the polling window

The header SHALL say whether polling is live, paused, or outside hours, and SHALL show when polling next starts or stops.

#### Scenario: Outside hours status

- **WHEN** the saved schedule is outside the workday window
- **THEN** the header says polling is outside hours and shows when it starts again

### Requirement: Manual refresh still works outside hours

Outside the workday window, Refresh SHALL request the zones once and update the visible snapshot.

#### Scenario: Refresh after hours

- **WHEN** polling is outside hours and the operator presses Refresh
- **THEN** the board fetches the zones once and shows the new snapshot
