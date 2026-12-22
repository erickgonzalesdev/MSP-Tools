# Dashboard pages

## Purpose

Gives operators more than one dashboard page over the same live NOC data, including the classic four-zone board and a KPI wallboard.

## ADDED Requirements

### Requirement: Multiple dashboard pages

The dashboard SHALL provide more than one page that an operator can open, and each page SHALL use the same live Worker data.

#### Scenario: Switch pages

- **WHEN** the operator opens a different dashboard page
- **THEN** that page is shown with current zone data and the previous page is no longer the active view

### Requirement: Classic NOC page

The dashboard SHALL include a classic page that shows the Network, Tickets & SLA, Security, and Business zones with their summary stats and lists.

#### Scenario: Classic page on first load

- **WHEN** the dashboard loads with no previously selected page
- **THEN** the classic four-zone page is shown

### Requirement: KPI wallboard page

The dashboard SHALL include a wallboard page that shows the same live counts as large KPI tiles suitable for a TV or wall display.

#### Scenario: Wallboard shows live counts

- **WHEN** the operator opens the wallboard page after data has loaded
- **THEN** the page shows live Network, Tickets, Security, and Business counts
