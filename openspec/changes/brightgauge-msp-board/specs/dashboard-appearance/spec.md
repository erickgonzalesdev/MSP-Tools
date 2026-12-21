# Dashboard appearance

## Purpose

Sets wall-fit type sizes so the main MSP board is readable from a standing distance.

## ADDED Requirements

### Requirement: Wall type is readable from a distance
On the wall-fit layout, zone titles, headline metrics, and exception rows SHALL use larger type than the current laptop board so the main values can be read from a standing distance across a room.

#### Scenario: Wall metrics are larger than laptop metrics
- **WHEN** the wallboard is shown on a wall-fit display
- **THEN** headline metric values are larger than the current `text-xl` laptop size, and list rows are larger than the current `text-sm` size
