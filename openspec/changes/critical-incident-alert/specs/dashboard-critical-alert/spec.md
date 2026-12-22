# Dashboard critical alert

## Purpose

Raises a rare red alert, with a short ping and a brief flash, only when a new critical Huntress incident appears after the board is already watching.

## ADDED Requirements

### Requirement: First security poll stays silent

The dashboard SHALL record the Huntress incidents returned by the first successful security poll and SHALL NOT ping or flash for those incidents.

#### Scenario: Reload with a critical incident already open

- **WHEN** the dashboard loads and the first successful security poll includes a Huntress incident whose severity is critical
- **THEN** the board shows that incident's count and does not ping or flash

### Requirement: New critical incident raises the alert

After the first successful security poll, the dashboard SHALL ping once and flash red briefly when a later poll returns a Huntress incident whose severity is critical and whose id was not present in an earlier successful security poll. The alert SHALL name the client and the incident, including on the wall layout.

#### Scenario: New critical incident on a later poll

- **WHEN** a later security poll returns a critical Huntress incident whose id was not seen before
- **THEN** the board pings once, flashes red briefly, and shows that incident's client and name

#### Scenario: Several new critical incidents in one poll

- **WHEN** one later security poll returns two new critical Huntress incidents
- **THEN** the board pings once and names both incidents

### Requirement: Lesser and standing conditions stay silent

The dashboard SHALL NOT ping or flash for a Huntress incident whose severity is high, medium, or low, for a critical incident that was already seen, or for offline devices, overdue tickets, Secure Score, or renewals.

#### Scenario: New high incident does not alert

- **WHEN** a later security poll returns a new Huntress incident whose severity is high
- **THEN** the board does not ping or flash for that incident

#### Scenario: Open critical incident stays quiet

- **WHEN** a later security poll still includes a critical Huntress incident that already raised an alert
- **THEN** the board does not ping or flash again for that incident

### Requirement: Mute and blocked audio

The dashboard SHALL provide a mute control for the alert ping. If the ping cannot play, the dashboard SHALL still show the visual alert and SHALL keep the board usable.

#### Scenario: Muted alert still flashes

- **WHEN** alert sound is muted and a new critical Huntress incident arrives
- **THEN** the board flashes and names the incident, and no ping plays

### Requirement: Reduced motion uses a static banner

When the display prefers reduced motion, the dashboard SHALL show a static red alert banner instead of a flashing animation.

#### Scenario: Reduced motion alert

- **WHEN** the display prefers reduced motion and a new critical Huntress incident arrives
- **THEN** the board shows a static red banner naming the incident and does not flash the screen
