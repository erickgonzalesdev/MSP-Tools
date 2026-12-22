# Dashboard (delta)

## MODIFIED Requirements

### Requirement: Four-zone layout

The dashboard SHALL display four primary zones: Network, Tickets & SLA, Security, and Business.

#### Scenario: Zones visible on load

- **WHEN** the classic dashboard page loads
- **THEN** all four zones are visible with their summary stats

### Requirement: Kiosk-friendly display

The dashboard SHALL support a full-screen / kiosk presentation mode suitable for a wallboard.

#### Scenario: Full-screen view

- **WHEN** the user enters kiosk mode
- **THEN** navigation chrome and edit controls are minimized and the active dashboard page fills the screen
