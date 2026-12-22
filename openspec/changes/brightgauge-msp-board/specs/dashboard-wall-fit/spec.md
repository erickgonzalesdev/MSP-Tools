# Dashboard wall fit

## Purpose

Shows the whole MSP board on the display actually in use, including a 4K screen whose CSS viewport is smaller than 3840×2160.

## ADDED Requirements

### Requirement: Four zones stay on one wall screen

On a 4K-class display or a large wall viewport, classic and wallboard SHALL show Network, Tickets & SLA, Security, and Business together without page scrolling.

#### Scenario: Scaled 4K CSS viewport still shows the full board

- **WHEN** the dashboard is open on a 4K display whose CSS viewport is 2560×1440 or 1920×1080
- **THEN** all four zones are visible without scrolling the page

#### Scenario: Native 4K CSS viewport shows the full board

- **WHEN** the dashboard is open in a 3840×2160 viewport
- **THEN** all four zones are visible without scrolling the page

#### Scenario: Kiosk on a 4K display

- **WHEN** the operator enters kiosk mode on a 4K display
- **THEN** all four zones remain visible without page scrolling

### Requirement: Laptop layouts may scroll

Viewports smaller than the wall-fit sizes MAY scroll the page as a whole. Zone lists SHALL still avoid nested scrollbars.

#### Scenario: Small laptop page

- **WHEN** the classic page is open on a laptop-sized viewport and the content is taller than the window
- **THEN** the page may scroll, and the zone lists do not add their own scrollbars
