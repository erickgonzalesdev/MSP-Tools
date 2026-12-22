# Dashboard

## ADDED Requirements

### Requirement: Four-zone layout

The dashboard SHALL display four primary zones: Network, Tickets & SLA, Security, and Business.

#### Scenario: Zones visible on load

- **WHEN** the dashboard loads
- **THEN** all four zones are visible with their summary stats

### Requirement: Live data from Workers

The dashboard SHALL poll the existing Cloudflare Worker endpoints for status data.

#### Scenario: Network status refresh

- **WHEN** the poll interval elapses
- **THEN** Network zone data is refreshed from the NinjaRMM, Meraki, Peplink, and UniFi endpoints

### Requirement: Kiosk-friendly display

The dashboard SHALL support a full-screen / kiosk presentation mode suitable for a wallboard.

#### Scenario: Full-screen view

- **WHEN** the user enters kiosk mode
- **THEN** navigation chrome is minimized and the four zones fill the screen

### Requirement: Desktop and web targets

The application SHALL run as a Tauri desktop app (Windows installable) and as a static web build suitable for Portainer.

#### Scenario: Same data in both targets

- **WHEN** the same endpoints are available
- **THEN** both the desktop app and the web build display equivalent zone data
