# Proposal: Critical incident alert

## Why

The wall already paints critical numbers red, but a new critical Huntress incident arrives silently on the next 60-second poll. The office needs a rare red alert, with a short audio ping and a brief red flash, only when a new incident is the most critical. Standing counts such as offline devices and overdue tickets must stay silent, or the wall would alert all day.

## What Changes

- After the first successful security poll, remember the Huntress incident ids already present and stay silent, including when a critical incident is already open.
- On a later poll, treat a Huntress incident as a new critical alert only when its id was not seen before and its severity is `critical`.
- For that alert, play one short ping and flash the screen red briefly, then leave the normal board in place.
- Name the client and the incident in the alert, including on the wall layout, where the incident list is currently hidden.
- If several new critical incidents arrive in the same poll, ping once and name each of them.
- Do not ping again for a critical incident that stays open.
- Ignore high, medium, and low incidents, offline counts, overdue tickets, Secure Score, and renewals for the ping and flash.
- Provide a mute control. If the browser has not yet received a click, keep the visual flash and do not fail the board when audio is blocked.
- When the screen prefers reduced motion, replace the flash with a static red banner for the same short period.

## Capabilities

### New Capabilities

- `dashboard-critical-alert`: A rare red alert, with a ping and a brief flash, when a new critical Huntress incident appears after the board is already watching.

### Modified Capabilities

- None. The living `dashboard` spec still lacks a Purpose section, and earlier wallboard changes have not been archived into living specs. This change adds a critical-alert capability rather than editing those missing living files.

## Impact

- Frontend: security poll handling in `noc.svelte.ts`, a small alert state module, an alert banner in `NocDashboard.svelte`, and a mute control in the header.
- Data: Huntress `incident_reports` already parsed for id, client, summary, and severity. No new Worker endpoint.
- Out of scope: alerts for high or lower incidents, offline or overdue thresholds, ticket priority, repeating alarms, SMS or email, acknowledging incidents back to Huntress, and changing the 60-second poll interval.
