# Dashboard filters

## Purpose

Lets an operator narrow the classic dashboard to one client and one status without covering the top of the page in company chips.

## ADDED Requirements

### Requirement: Compact client selector

The classic page SHALL provide a compact client selector that lists the available clients and an all-clients option. The selector SHALL not render one visible button for every client at once.

#### Scenario: Choose one client

- **WHEN** the operator selects a client from the compact selector
- **THEN** the classic page shows zone stats and lists for that client only

#### Scenario: Clear the client filter

- **WHEN** the operator chooses the all-clients option
- **THEN** the classic page shows zone stats and lists for every active client again

### Requirement: Compact status selector

The classic page SHALL provide a compact status selector that lists the available statuses and an all-statuses option. The selector SHALL not render one visible button for every status at once.

#### Scenario: Choose one status

- **WHEN** the operator selects a status from the compact selector
- **THEN** the classic page shows only the matching rows for that status

#### Scenario: Clear the status filter

- **WHEN** the operator chooses the all-statuses option
- **THEN** the classic page shows rows for every status again

### Requirement: Filter bar stays compact

The classic-page filter controls SHALL stay within a short header band and SHALL not use a nested scroll area of client or status chips.

#### Scenario: Many clients do not create a chip grid

- **WHEN** dozens of clients are available
- **THEN** the filter bar remains a compact control row without a wrapped chip grid and without its own scrollbar
