# Dashboard screen fit

## Purpose

Fits the most important classic and wallboard data to the screen actually in use, including laptop windows that currently scroll.

## ADDED Requirements

### Requirement: Four zones fit the current screen

On classic and wallboard, the dashboard SHALL size the layout from the current window and SHALL show Network, Tickets & SLA, Security, and Business together without page scrolling.

#### Scenario: Laptop window shows all four zones

- **WHEN** the classic page is open in a laptop-sized window
- **THEN** all four zones are visible without scrolling the page

#### Scenario: Wall window shows all four zones

- **WHEN** the wallboard is open on a 4K display, including a scaled CSS viewport
- **THEN** all four zones are visible without scrolling the page

### Requirement: Headline numbers stay readable

The fitted layout SHALL keep each zone's headline KPI numbers visible and SHALL NOT shrink those numbers below a readable minimum. When the window is too small for every row, the dashboard SHALL hide secondary rows before it hides the named exceptions.

#### Scenario: Short window keeps the named exception

- **WHEN** the window is too short for every ticket row and chart
- **THEN** the ticket KPI numbers and the named urgent ticket stay visible

### Requirement: Edit and branding use the normal page

When edit mode is open or the branding panel is open, the dashboard SHALL use the normal page flow so those controls stay usable.

#### Scenario: Edit mode is not locked to the fit

- **WHEN** the operator opens edit mode
- **THEN** the tile editor is usable even if the page needs to scroll
