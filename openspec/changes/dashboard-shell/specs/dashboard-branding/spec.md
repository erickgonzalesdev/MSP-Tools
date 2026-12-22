# Dashboard branding

## Purpose

Lets an operator apply Altec branding, including a logo and theme colors, to the dashboard shell on desktop and web.

## ADDED Requirements

### Requirement: Logo

The dashboard SHALL let the operator set a logo that appears in the dashboard header.

#### Scenario: Logo shown after it is set

- **WHEN** the operator sets a logo
- **THEN** that logo is visible in the header on the current page

### Requirement: Theme colors

The dashboard SHALL let the operator set theme colors used for the page background, tiles, and accent.

#### Scenario: Colors apply across pages

- **WHEN** the operator saves new theme colors
- **THEN** the open page and the other dashboard pages use those colors

### Requirement: Branding on both targets

The dashboard SHALL apply the same branding controls in the Tauri desktop app and the static web build.

#### Scenario: Web build shows saved branding

- **WHEN** branding has been saved and the static web build is opened in that browser
- **THEN** the saved logo and colors are shown
