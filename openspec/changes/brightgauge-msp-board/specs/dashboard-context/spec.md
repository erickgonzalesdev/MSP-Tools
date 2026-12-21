# Dashboard context

## Purpose

Keeps MSP exception context on the board and pairs it with a visual summary for each zone.

## ADDED Requirements

### Requirement: Wallboard zone overview includes visuals
The wallboard SHALL present Network, Tickets & SLA, Security, and Business as zone overviews with metrics, a visual summary, and exception context.

#### Scenario: Default wallboard shows visuals and context
- **WHEN** the wallboard loads with the default layout and live data
- **THEN** each visible zone overview shows its headline metrics, a visual summary, and the exception context for that zone
