# Dashboard viewport

## Purpose

Keeps the classic page and the wallboard usable as a wall display by fitting their main sections on a 4K screen without page scrolling.

## ADDED Requirements

### Requirement: Classic page fits 4K without page scroll

On a 3840×2160 CSS viewport, the classic page SHALL show its header, filters, and all four zone sections without page scrolling.

#### Scenario: Classic board on a 4K screen

- **WHEN** the classic page is open in a 3840×2160 viewport with live zone data
- **THEN** Network, Tickets & SLA, Security, and Business are all visible without scrolling the page

#### Scenario: Classic kiosk on a 4K screen

- **WHEN** the classic page is in kiosk mode on a 3840×2160 viewport
- **THEN** the four zone sections remain visible without page scrolling

### Requirement: Wallboard fits 4K without page scroll

On a 3840×2160 CSS viewport, the wallboard SHALL show its header and main zone sections without page scrolling.

#### Scenario: Wallboard on a 4K screen

- **WHEN** the wallboard is open in a 3840×2160 viewport with live data
- **THEN** the main wallboard sections are visible without scrolling the page

#### Scenario: Wallboard kiosk on a 4K screen

- **WHEN** the wallboard is in kiosk mode on a 3840×2160 viewport
- **THEN** the main wallboard sections remain visible without page scrolling

### Requirement: Smaller screens may scroll the page

Viewports smaller than 3840×2160 MAY scroll the page as a whole. Zone lists SHALL still avoid nested scrollbars.

#### Scenario: Laptop-sized classic page

- **WHEN** the classic page is open below the 4K viewport size and the content is taller than the window
- **THEN** the page may scroll, and the zone lists do not add their own scrollbars
