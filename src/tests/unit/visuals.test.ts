import { describe, expect, it } from 'vitest';
import type { ZoneState } from '$lib/types';
import {
	clientIssueBars,
	networkMix,
	renewalUrgency,
	scoreTone,
	ticketPressure
} from '$lib/visuals';

const tickets: ZoneState = {
	loading: false,
	stats: [
		{ label: 'Open', value: 171 },
		{ label: 'Overdue', value: 72, tone: 'critical' },
		{ label: 'Unassigned', value: 24, tone: 'warn' },
		{ label: 'Waiting on us', value: 102 },
		{ label: 'Waiting on client', value: 45 },
		{ label: 'On hold', value: 69, tone: 'warn' }
	]
};

describe('dashboard visuals', () => {
	it('builds a network health mix from zone stats', () => {
		const mix = networkMix({
			loading: false,
			stats: [
				{ label: 'Online', value: 10 },
				{ label: 'Offline', value: 2 },
				{ label: 'Warning', value: 1 }
			]
		});
		expect(mix.map((slice) => slice.value)).toEqual([10, 2, 1]);
	});

	it('builds ticket pressure from Halo aggregate counts', () => {
		expect(ticketPressure(tickets).map((row) => [row.label, row.value])).toEqual([
			['Overdue', 72],
			['Unassigned', 24],
			['Waiting on us', 102],
			['Waiting on client', 45],
			['On hold', 69]
		]);
	});

	it('ranks clients with the most device issues', () => {
		const bars = clientIssueBars([
			{ client: 'A', online: 4, offline: 1, warning: 0 },
			{ client: 'B', online: 2, offline: 3, warning: 1 },
			{ client: 'C', online: 5, offline: 0, warning: 0 }
		]);
		expect(bars.map((row) => row.label)).toEqual(['B', 'A']);
	});

	it('compares 14-day and 45-day renewals', () => {
		const rows = renewalUrgency([
			{
				id: '1',
				client: 'A',
				product: 'Mail',
				quantity: 1,
				endDate: '2026-12-24',
				daysUntil: 3
			},
			{
				id: '2',
				client: 'B',
				product: 'Backup',
				quantity: 2,
				endDate: '2027-01-20',
				daysUntil: 30
			}
		]);
		expect(rows.map((row) => row.value)).toEqual([1, 2]);
	});

	it('scores Secure Score against the existing thresholds', () => {
		expect(scoreTone(null, 70, 50)).toBe('neutral');
		expect(scoreTone(40, 70, 50)).toBe('critical');
		expect(scoreTone(60, 70, 50)).toBe('warn');
		expect(scoreTone(80, 70, 50)).toBe('ok');
	});
});
