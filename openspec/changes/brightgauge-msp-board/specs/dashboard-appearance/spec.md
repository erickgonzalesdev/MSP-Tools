# Dashboard appearance

## Purpose

Sets wall-fit type sizes and KPI treatment so the main MSP board is readable from a standing distance.

## ADDED Requirements

### Requirement: Wall type is readable from a distance

On the wall-fit layout, zone titles, KPI numbers, gauge values, and exception rows SHALL use larger type than the current laptop board so the main values can be read from a standing distance across a room.

#### Scenario: Wall metrics are larger than laptop metrics

- **WHEN** the wallboard is shown on a wall-fit display
- **THEN** KPI numbers are larger than the current `text-xl` laptop size, and list rows are larger than the current `text-sm` size

### Requirement: Wall KPI numbers use status color

On the wall-fit layout, a KPI number in an ok, warn, or critical state SHALL use that tone so an alert value is visible from across the room.

#### Scenario: Offline count is an alert color

- **WHEN** the Network zone reports one or more offline devices on a wall-fit display
- **THEN** the Offline KPI number uses the critical tone
