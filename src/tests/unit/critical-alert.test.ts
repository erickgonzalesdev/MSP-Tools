import { describe, expect, it, vi } from 'vitest';
import { CriticalAlertTracker, playCriticalPing } from '$lib/dashboard/criticalAlert';
import type { SecurityIncident } from '$lib/types';

function incident(
	id: string,
	severity: string,
	client = 'Northwind',
	summary = 'Suspicious login'
): SecurityIncident {
	return { id, severity, client, summary };
}

describe('critical alert tracker', () => {
	it('stays silent on the first successful poll even when a critical incident is open', () => {
		const tracker = new CriticalAlertTracker();
		expect(tracker.observe([incident('1', 'critical')])).toEqual([]);
	});

	it('alerts once for a new critical incident, including mixed-case severity', () => {
		const tracker = new CriticalAlertTracker();
		tracker.observe([incident('1', 'low')]);
		expect(
			tracker.observe([incident('1', 'low'), incident('2', 'Critical', 'Contoso', 'Ransomware')])
		).toEqual([{ id: '2', client: 'Contoso', summary: 'Ransomware' }]);
	});

	it('stays silent for a new high incident', () => {
		const tracker = new CriticalAlertTracker();
		tracker.observe([]);
		expect(tracker.observe([incident('9', 'high')])).toEqual([]);
	});

	it('does not clear the baseline when a later poll is skipped', () => {
		const tracker = new CriticalAlertTracker();
		tracker.observe([incident('1', 'critical')]);
		expect(tracker.observe(null)).toEqual([]);
		expect(tracker.observe([incident('1', 'critical')])).toEqual([]);
	});

	it('does not alert again for a critical incident that stays open', () => {
		const tracker = new CriticalAlertTracker();
		tracker.observe([]);
		expect(tracker.observe([incident('4', 'critical')])).toHaveLength(1);
		expect(tracker.observe([incident('4', 'critical')])).toEqual([]);
	});

	it('names every new critical incident from the same poll', () => {
		const tracker = new CriticalAlertTracker();
		tracker.observe([]);
		expect(
			tracker.observe([
				incident('1', 'critical', 'Northwind', 'One'),
				incident('2', 'critical', 'Contoso', 'Two')
			])
		).toEqual([
			{ id: '1', client: 'Northwind', summary: 'One' },
			{ id: '2', client: 'Contoso', summary: 'Two' }
		]);
	});
});

describe('critical alert ping', () => {
	it('returns false when audio cannot start', async () => {
		vi.stubGlobal('AudioContext', undefined);
		await expect(playCriticalPing()).resolves.toBe(false);
		vi.unstubAllGlobals();
	});
});
