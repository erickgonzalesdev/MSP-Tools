# Dashboard lists

## Purpose

Presents the classic-page zone lists in a fixed sort order without nested scrollbars, so operators can scan the most important rows first.

## ADDED Requirements

### Requirement: Sorted zone lists

Each classic-page zone list SHALL show its rows in a stable sort that puts the most urgent or unhealthy items first.

#### Scenario: Devices put offline and warning first

- **WHEN** the Network list contains offline, warning, and online devices
- **THEN** offline and warning devices appear before online devices

#### Scenario: Tickets put overdue first

- **WHEN** the Tickets list contains overdue and non-overdue tickets
- **THEN** overdue tickets appear before the other tickets

#### Scenario: Incidents put higher severity first

- **WHEN** the Incidents list contains mixed severities
- **THEN** higher-severity incidents appear before lower-severity incidents

#### Scenario: Renewals put sooner end dates first

- **WHEN** the Renewals list contains multiple renewals
- **THEN** renewals with fewer days remaining appear first

### Requirement: No nested list scrollbars

Classic-page zone lists SHALL not use a fixed-height overflowing list box with its own scrollbar.

#### Scenario: Device list has no inner scrollbar

- **WHEN** the Network zone shows more devices than fit in the previous short list box
- **THEN** the device list does not present a nested scrollbar inside the zone card

### Requirement: Top slice with remaining count

Each classic-page zone list SHALL show only a short top slice of the sorted matching rows. When more matching rows exist, the list SHALL state how many remain.

#### Scenario: Long device list is capped

- **WHEN** more than the top-slice limit of devices match the current filters
- **THEN** the Network list shows the top slice and a note with the remaining count
