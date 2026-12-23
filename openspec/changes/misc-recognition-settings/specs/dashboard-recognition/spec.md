# Dashboard recognition

## Purpose

Lists each technician on the Misc screen with tickets closed today and how many of those closed by the resolution due time.

## ADDED Requirements

### Requirement: Technician list shows closed today and resolution SLA

The Misc technician widget SHALL list each technician returned by the closed-today feed. For each technician, the widget SHALL show tickets closed today and how many of those tickets closed by the resolution due time.

#### Scenario: Feed returns two technicians

- **WHEN** the closed-today feed returns two technicians with closed-today and resolution-SLA counts
- **THEN** Misc lists both technicians and shows both counts for each

### Requirement: Today follows the board timezone

The dashboard SHALL treat today as the current calendar day in the saved schedule timezone when a schedule exists, and otherwise in the browser timezone. The closed-today request SHALL include that timezone.

#### Scenario: Schedule timezone is saved

- **WHEN** a workday schedule is saved with timezone `America/Chicago`
- **THEN** the closed-today request uses `America/Chicago`

### Requirement: Missing closed-today feed stays not connected

When the closed-today feed URL is empty, the technician widget SHALL say the feed is not connected and SHALL NOT invent technician counts.

#### Scenario: URL not set yet

- **WHEN** Misc is showing and no closed-today feed URL is saved
- **THEN** the technician widget says the feed is not connected
