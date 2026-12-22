# Dashboard (delta)

## ADDED Requirements

### Requirement: Parse Worker responses

The dashboard SHALL parse the JSON returned by each Cloudflare Worker into typed devices, tickets, and stats.

#### Scenario: Network devices appear

- **WHEN** the NinjaRMM, Meraki, Peplink, or UniFi endpoints return devices
- **THEN** those devices appear in the Network zone with status

### Requirement: Client filtering

The dashboard SHALL exclude inactive clients and apply org aliases the same way the original HTML did.

#### Scenario: Inactive client hidden

- **WHEN** a device or ticket belongs to a name in the inactive set
- **THEN** it is omitted from counts and lists

### Requirement: Chip filters

The dashboard SHALL let the operator filter the visible data by client or status via chips.

#### Scenario: Filter to one client

- **WHEN** the operator selects a client chip
- **THEN** only that client's devices and tickets are shown

## MODIFIED Requirements

### Requirement: Live data from Workers

(Previously: refresh Network from four endpoints. Now includes all eight endpoints and typed parsing.)

#### Scenario: All zones update

- **WHEN** the poll interval elapses
- **THEN** all four zones refresh from their respective Workers and re-render with parsed data
