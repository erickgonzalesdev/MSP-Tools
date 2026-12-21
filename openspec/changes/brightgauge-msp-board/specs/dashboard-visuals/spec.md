# Dashboard visuals

## Purpose

Makes the main MSP board readable at a glance by pairing each zone with BrightGauge-style gauges or mix charts drawn from the live snapshot.

## ADDED Requirements

### Requirement: Network health visual
The Network zone on classic and wallboard SHALL show a visual mix of online, offline, and warning devices, and SHALL still name clients that have offline or warning devices.

#### Scenario: Offline devices appear in the network visual
- **WHEN** one or more monitored devices are offline
- **THEN** the Network zone shows a health mix visual that includes the offline share and at least one affected client

### Requirement: Ticket pressure visual
The Tickets & SLA zone on classic and wallboard SHALL show a visual mix of ticket pressure, including overdue work, and SHALL still name urgent tickets with client and owner when those fields are present.

#### Scenario: Overdue tickets appear in the ticket visual
- **WHEN** Halo reports overdue tickets
- **THEN** the Tickets zone shows a pressure visual that includes overdue work and at least one overdue ticket with its client

### Requirement: Security posture gauges
The Security zone on classic and wallboard SHALL show Secure Score and MFA as gauges or equivalent threshold visuals, and SHALL still name the worst tenants when those lists are non-empty.

#### Scenario: Secure Score is shown as a gauge
- **WHEN** CIPP returns an average Secure Score
- **THEN** the Security zone shows that score as a gauge or threshold visual and at least one named low-score tenant when low-score tenants exist

### Requirement: Renewal urgency visual
The Business zone on classic and wallboard SHALL show renewal urgency as a visual comparison of near-term renewals, and SHALL still name the soonest renewals with client and days remaining.

#### Scenario: Soon renewals appear in the business visual
- **WHEN** one or more subscriptions renew within 45 days
- **THEN** the Business zone shows a renewal urgency visual and at least one soonest renewal with client and days remaining
