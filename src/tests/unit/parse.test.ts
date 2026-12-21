import { describe, expect, it } from 'vitest';
import {
	mergeNetwork,
	parseCipp,
	parseHalo,
	parseHuntress,
	parseNetworkOrg,
	parseNinja,
	parsePax8
} from '$lib/parse';

describe('worker parsers', () => {
	it('parses Ninja devices with status', () => {
		const snapshot = parseNinja({
			updated: '2026-12-21T00:00:00Z',
			devices: [
				{
					id: 62,
					client: 'Altec Solutions Group',
					name: 'Peplink Balance 380X',
					role: 'Firewall',
					status: 'online'
				}
			]
		});
		expect(snapshot.online).toBe(1);
		expect(snapshot.devices[0]?.name).toBe('Peplink Balance 380X');
		expect(snapshot.devices[0]?.status).toBe('online');
	});

	it('parses Meraki offline devices and alerting as warning', () => {
		const snapshot = parseNetworkOrg(
			{
				networks: [
					{
						orgName: 'Christian County Emergency Services 911',
						totalDevices: 4,
						offlineCount: 2,
						offlineDevices: [
							{ name: 'CC911 Admin MS120-24', status: 'alerting' },
							{ name: 'CC911 Dispatch MS120-48', status: 'alerting' }
						]
					}
				],
				staleHidden: 9,
				staleDays: 30
			},
			'meraki'
		);
		expect(snapshot.online).toBe(2);
		expect(snapshot.warning).toBe(2);
		expect(snapshot.devices).toHaveLength(3);
		expect(snapshot.devices.some((device) => device.status === 'online')).toBe(true);
		expect(snapshot.notes[0]).toContain('9 stale hidden');
	});

	it('counts UniFi offline devices even when the offline list is empty', () => {
		const snapshot = parseNetworkOrg(
			{
				networks: [{ orgName: 'BCFO', totalDevices: 2, offlineCount: 1, offlineDevices: [] }]
			},
			'unifi'
		);
		expect(snapshot.offline).toBe(1);
		expect(snapshot.online).toBe(1);
		expect(snapshot.devices.some((device) => device.status === 'offline')).toBe(true);
		expect(snapshot.devices[0]?.client).toBe('BCFO TitleWorks');
	});

	it('parses Halo tickets and inactive clients', () => {
		const snapshot = parseHalo({
			openCount: 170,
			overdueCount: 72,
			unassignedCount: 22,
			waitingOnUsCount: 98,
			waitingOnClientCount: 45,
			onHoldCount: 12,
			inactiveClients: ['McCoy Auto Group'],
			recentTickets: [
				{
					id: 25787,
					client: 'Habitat for Humanity',
					summary: 'Google Drive',
					status: 'Waiting on client',
					priority: 'Medium',
					overdue: false,
					ageDays: 0,
					dueIn: '2h'
				}
			]
		});
		expect(snapshot.open).toBe(170);
		expect(snapshot.waitingOnClient).toBe(45);
		expect(snapshot.onHold).toBe(12);
		expect(snapshot.tickets[0]?.client).toBe('Habitat for Humanity');
		expect(snapshot.inactiveClients).toEqual(['McCoy Auto Group']);
	});

	it('parses CIPP and Huntress security data', () => {
		const cipp = parseCipp({
			avgSecureScore: 42,
			avgMfaPercent: 63,
			lowScoreTenants: [{ tenant: 'BEC CFO', securePercent: 37 }],
			lowMfaTenants: [{ tenant: 'BEC CFO', mfaPercent: 41 }],
			noAccess: [{ tenant: 'Ozarks Lyric Opera', error: 'invalid_grant' }]
		});
		const huntress = parseHuntress(
			{
				incident_reports: [
					{
						id: 1,
						organization_id: 10,
						subject: 'LOW - Incident on host (Gold Mechanical)',
						severity: 'critical',
						status: 'sent',
						platform: 'microsoft_365',
						sent_at: '2026-12-21T12:00:00Z',
						body: 'Organization: Gold Mechanical'
					}
				]
			},
			{ organizations: [{ id: 10, name: 'Gold Mechanical' }] }
		);
		expect(cipp.secureScore).toBe(42);
		expect(cipp.noAccess).toBe(1);
		expect(cipp.lowScoreRows[0]).toEqual({ tenant: 'BEC CFO', value: 37 });
		expect(cipp.lowMfaRows[0]).toEqual({ tenant: 'BEC CFO', value: 41 });
		expect(cipp.noAccessRows[0]?.tenant).toBe('Ozarks Lyric Opera');
		expect(huntress.openIncidents).toBe(1);
		expect(huntress.criticalIncidents).toBe(1);
		expect(huntress.incidents[0]?.client).toBe('Gold Mechanical');
		expect(huntress.incidents[0]?.platform).toBe('microsoft_365');
		expect(huntress.incidents[0]?.sentAt).toBe('2026-12-21T12:00:00Z');
	});

	it('parses Pax8 companies, licenses, and near-term renewals', () => {
		const end = new Date(Date.now() + 10 * 86_400_000).toISOString();
		const snapshot = parsePax8(
			{
				content: [
					{ id: 'c1', name: 'Thompson Sales Company', status: 'Active' },
					{ id: 'c2', name: 'Old Co', status: 'Deleted' }
				]
			},
			{
				content: [
					{
						id: 's1',
						companyId: 'c1',
						productName: 'Exchange Online',
						quantity: 4,
						status: 'Active',
						commitment: { endDate: end }
					}
				]
			}
		);
		expect(snapshot.companies).toBe(1);
		expect(snapshot.licenses).toBe(4);
		expect(snapshot.renewals).toHaveLength(1);
		expect(snapshot.renewals[0]?.client).toBe('Thompson Sales');
	});

	it('merges network sources', () => {
		const merged = mergeNetwork([
			parseNinja({ devices: [{ id: 1, name: 'FW', client: 'Altec', status: 'online' }] }),
			parseNetworkOrg(
				{
					networks: [
						{ orgName: 'Thompson Sales', totalDevices: 8, offlineCount: 0, offlineDevices: [] }
					]
				},
				'meraki'
			)
		]);
		expect(merged.online).toBe(9);
		expect(merged.devices.some((device) => device.name === '8 online')).toBe(true);
	});
});
