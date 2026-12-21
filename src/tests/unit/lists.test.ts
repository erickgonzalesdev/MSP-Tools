import { describe, expect, it } from 'vitest';
import {
	affectedClients,
	capList,
	monitoredTotal,
	renewalsWithin,
	sortDevices,
	sortIncidents,
	sortRenewals,
	sortTenantScores,
	sortTickets
} from '$lib/lists';
import type { Device, Renewal, SecurityIncident, Ticket } from '$lib/types';

describe('list sorting and capping', () => {
	it('sorts devices with offline and warning first', () => {
		const devices: Device[] = [
			{ id: '1', name: 'A', client: 'Beta', status: 'online', source: 'ninja' },
			{ id: '2', name: 'B', client: 'Alpha', status: 'offline', source: 'meraki' },
			{ id: '3', name: 'C', client: 'Alpha', status: 'warning', source: 'unifi' }
		];
		expect(sortDevices(devices).map((device) => device.id)).toEqual(['2', '3', '1']);
	});

	it('sorts tickets with overdue first', () => {
		const tickets: Ticket[] = [
			{ id: 1, client: 'A', summary: 'Later', overdue: false, ageDays: 10 },
			{ id: 2, client: 'A', summary: 'Soon', overdue: true, ageDays: 2 },
			{ id: 3, client: 'A', summary: 'Older overdue', overdue: true, ageDays: 20 }
		];
		expect(sortTickets(tickets).map((ticket) => ticket.id)).toEqual([3, 2, 1]);
	});

	it('sorts incidents by severity', () => {
		const incidents: SecurityIncident[] = [
			{ id: 1, client: 'A', summary: 'Low one', severity: 'low' },
			{ id: 2, client: 'A', summary: 'Critical one', severity: 'critical' },
			{ id: 3, client: 'A', summary: 'High one', severity: 'high' }
		];
		expect(sortIncidents(incidents).map((incident) => incident.id)).toEqual([2, 3, 1]);
	});

	it('sorts renewals by soonest end date', () => {
		const renewals: Renewal[] = [
			{ id: '1', client: 'A', product: 'B', quantity: 1, endDate: '2026-02-01', daysUntil: 40 },
			{ id: '2', client: 'A', product: 'A', quantity: 1, endDate: '2026-01-01', daysUntil: 10 }
		];
		expect(sortRenewals(renewals).map((renewal) => renewal.id)).toEqual(['2', '1']);
	});

	it('caps a long list and reports the remaining count', () => {
		const items = Array.from({ length: 11 }, (_, index) => index + 1);
		expect(capList(items)).toEqual({ items: [1, 2, 3, 4, 5, 6, 7, 8], remaining: 3 });
	});

	it('lists clients with offline or warning devices first by severity', () => {
		expect(
			affectedClients([
				{ client: 'Healthy', online: 4, offline: 0, warning: 0 },
				{ client: 'Warn Co', online: 2, offline: 0, warning: 3 },
				{ client: 'Down Co', online: 1, offline: 5, warning: 0 }
			]).map((row) => row.client)
		).toEqual(['Down Co', 'Warn Co']);
		expect(
			monitoredTotal([
				{ client: 'A', online: 4, offline: 1, warning: 1 },
				{ client: 'B', online: 2, offline: 0, warning: 0 }
			])
		).toBe(8);
	});

	it('sorts tenant scores from lowest to highest and counts near-term renewals', () => {
		expect(
			sortTenantScores([
				{ tenant: 'B', value: 60 },
				{ tenant: 'A', value: 20 }
			]).map((row) => row.tenant)
		).toEqual(['A', 'B']);
		const renewals: Renewal[] = [
			{ id: '1', client: 'A', product: 'Soon', quantity: 1, endDate: '2026-01-01', daysUntil: 7 },
			{ id: '2', client: 'A', product: 'Later', quantity: 1, endDate: '2026-02-01', daysUntil: 30 }
		];
		expect(renewalsWithin(renewals, 14).map((row) => row.id)).toEqual(['1']);
	});
});
