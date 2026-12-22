# Dashboard logo layout

## Purpose

Shows a wall-readable header logo and lets the operator place that logo beside the title or in the middle of the top bar.

## ADDED Requirements

### Requirement: Header logo is larger than the laptop mark

When a logo is set, the dashboard SHALL show it in the header larger than 40 by 40 pixels, and larger again on the wall layout, while preserving the image aspect ratio.

#### Scenario: Wall header shows a larger logo

- **WHEN** a logo is saved and the wall layout is showing
- **THEN** the header logo is larger than the 40 pixel mark used by the previous laptop header

### Requirement: Logo placement is selectable

The dashboard SHALL let the operator place the logo beside the title or in the middle of the top bar. The saved placement SHALL apply on classic and wallboard.

#### Scenario: Center placement

- **WHEN** the operator sets logo placement to the middle of the top bar
- **THEN** the logo appears in the middle of the header on the current page

#### Scenario: Placement survives reload

- **WHEN** a logo placement has been saved and the dashboard is reloaded in that browser
- **THEN** the header uses the saved placement

### Requirement: Branding export keeps logo placement

Export JSON and Import JSON SHALL include the saved logo placement with the rest of branding.

#### Scenario: Imported board restores center placement

- **WHEN** the operator imports a dashboard document whose logo placement is the middle of the top bar
- **THEN** the header shows the logo in the middle of the top bar
