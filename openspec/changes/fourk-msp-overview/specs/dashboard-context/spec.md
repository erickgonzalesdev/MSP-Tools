# Dashboard context

## Purpose

Turns classic and wallboard into an MSP bird's-eye view by pairing each live metric with the clients, owners, shares, and exception rows that explain it.

## ADDED Requirements

### Requirement: Network context

The Network section on classic and wallboard SHALL show online, offline, and warning counts together with the monitored device total. When offline or warning devices exist, the section SHALL identify the clients that have those devices and SHALL show the top unhealthy devices.

#### Scenario: Offline devices name the affected clients

- **WHEN** one or more monitored devices are offline
- **THEN** the Network section shows the offline count, the monitored total, at least one client that has offline devices, and at least one offline device row

#### Scenario: Network filter still applies

- **WHEN** the classic page is filtered to one client
- **THEN** the Network section shows that client's counts, affected-client context, and device rows

### Requirement: Ticket context

The Tickets & SLA section on classic and wallboard SHALL show open, overdue, unassigned, and waiting-on-us counts together with waiting-on-client and on-hold counts. Unfiltered headline counts SHALL use the Halo totals. The section SHALL show urgent recent tickets with client and owner when those fields are present.

#### Scenario: Overdue work is explained

- **WHEN** Halo reports overdue tickets
- **THEN** the Tickets section shows the overdue count, the open count, and at least one overdue ticket with its client

#### Scenario: Waiting and hold pressure is visible

- **WHEN** Halo reports tickets waiting on the client or on hold
- **THEN** the Tickets section shows those waiting-on-client and on-hold counts

### Requirement: Security context

The Security section on classic and wallboard SHALL show Secure Score and MFA together with the counts of low-score tenants, low-MFA tenants, tenants without CIPP access, open incidents, and critical or high incidents. When those tenant or incident lists are non-empty, the section SHALL name the worst tenants and the top incidents.

#### Scenario: Weak Secure Score names tenants

- **WHEN** CIPP returns one or more low-score tenants
- **THEN** the Security section shows the average Secure Score and at least one named low-score tenant with that tenant's score

#### Scenario: Open incidents name the client

- **WHEN** Huntress returns open incidents
- **THEN** the Security section shows the open incident count and at least one incident with client and severity

### Requirement: Business context

The Business section on classic and wallboard SHALL show company count, license count, renewals within 45 days, and renewals within 14 days. When renewals exist, the section SHALL show the soonest renewals with client, product, and days remaining.

#### Scenario: Upcoming renewals are listed

- **WHEN** one or more subscriptions renew within 45 days
- **THEN** the Business section shows the renewal count and at least one soonest renewal with client and days remaining

### Requirement: Wallboard is a zone overview

The wallboard SHALL present Network, Tickets & SLA, Security, and Business as zone overviews with metrics and exception context. It SHALL NOT present the default board as isolated metric boxes that show only a label and a value.

#### Scenario: Default wallboard shows zone overviews

- **WHEN** the wallboard loads with the default layout and live data
- **THEN** each visible zone overview shows its headline metrics and the exception context for that zone

### Requirement: Existing board behavior stays

Classic filters, list sorting, list caps, branding, edit mode, kiosk, now-playing, and polling SHALL continue to work after the overview change.

#### Scenario: Filters and now-playing still work

- **WHEN** the operator changes a classic filter or views the now-playing widget
- **THEN** filtering still narrows classic zone data, and the now-playing widget still appears on pages that include it
