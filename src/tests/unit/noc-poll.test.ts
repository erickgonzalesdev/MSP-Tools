import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryConfigBackend } from '$lib/dashboard/configBackend';
import { prefersReducedMotion } from '$lib/dashboard/criticalAlert';
import { defaultDocument } from '$lib/dashboard/document';
import { dashboard } from '$lib/stores/dashboard.svelte';
import { noc } from '$lib/stores/noc.svelte';

function jsonResponse(body: unknown) {
	return new Response(JSON.stringify(body), {
		status: 200,
		headers: { 'Content-Type': 'application/json' }
	});
}

describe('noc polling and alerts', () => {
	beforeEach(() => {
		localStorage.clear();
		dashboard.useBackend(new MemoryConfigBackend());
		dashboard.doc = defaultDocument();
		dashboard.scheduleError = null;
		noc.stop();
		noc.paused = false;
		noc.criticalAlert = null;
		vi.useFakeTimers();
		vi.stubGlobal(
			'AudioContext',
			class {
				state = 'running';
				currentTime = 0;
				destination = {};
				createOscillator() {
					return {
						type: 'sine',
						frequency: { value: 0 },
						connect() {},
						start() {},
						stop() {}
					};
				}
				createGain() {
					return { gain: { value: 0 }, connect() {} };
				}
				async resume() {}
				async close() {}
			}
		);
	});

	afterEach(() => {
		noc.stop();
		vi.unstubAllGlobals();
		vi.useRealTimers();
	});

	it('polls every 60 seconds when no schedule is saved', async () => {
		const fetchMock = vi.fn(async () => jsonResponse({}));
		vi.stubGlobal('fetch', fetchMock);
		noc.start();
		await vi.runOnlyPendingTimersAsync();
		const first = fetchMock.mock.calls.length;
		expect(first).toBeGreaterThan(0);
		await vi.advanceTimersByTimeAsync(60_000);
		expect(fetchMock.mock.calls.length).toBeGreaterThan(first);
	});

	it('does not auto-poll outside the saved window, and Refresh still fetches', async () => {
		dashboard.setPollSchedule({
			start: '08:00',
			end: '17:00',
			days: [1, 2, 3, 4, 5],
			timeZone: 'UTC'
		});
		vi.setSystemTime(new Date('2026-12-22T20:00:00Z'));
		const fetchMock = vi.fn(async () => jsonResponse({}));
		vi.stubGlobal('fetch', fetchMock);
		noc.start();
		await Promise.resolve();
		await vi.runOnlyPendingTimersAsync();
		const afterFirst = fetchMock.mock.calls.length;
		expect(afterFirst).toBeGreaterThan(0);
		await vi.advanceTimersByTimeAsync(60_000);
		expect(fetchMock.mock.calls.length).toBe(afterFirst);
		await noc.pollAll();
		expect(fetchMock.mock.calls.length).toBeGreaterThan(afterFirst);
	});

	it('does not start the automatic timer while paused', async () => {
		const fetchMock = vi.fn(async () => jsonResponse({}));
		vi.stubGlobal('fetch', fetchMock);
		noc.start();
		await vi.runOnlyPendingTimersAsync();
		noc.pause();
		const pausedCount = fetchMock.mock.calls.length;
		await vi.advanceTimersByTimeAsync(60_000);
		expect(fetchMock.mock.calls.length).toBe(pausedCount);
	});

	it('resumes automatic polling after the workday starts', async () => {
		dashboard.setPollSchedule({
			start: '08:00',
			end: '17:00',
			days: [1, 2, 3, 4, 5],
			timeZone: 'UTC'
		});
		vi.setSystemTime(new Date('2026-12-22T07:30:00Z'));
		const fetchMock = vi.fn(async () => jsonResponse({}));
		vi.stubGlobal('fetch', fetchMock);
		noc.start();
		await vi.runOnlyPendingTimersAsync();
		const outside = fetchMock.mock.calls.length;
		await vi.advanceTimersByTimeAsync(60_000);
		expect(fetchMock.mock.calls.length).toBe(outside);
		vi.setSystemTime(new Date('2026-12-22T08:30:00Z'));
		await vi.advanceTimersByTimeAsync(60_000);
		expect(fetchMock.mock.calls.length).toBeGreaterThan(outside);
	});

	it('stays silent on the first Huntress poll and alerts on a later new critical incident', async () => {
		let incidents = [{ id: 1, severity: 'critical', subject: 'Already open', organization_id: 1 }];
		vi.stubGlobal(
			'fetch',
			vi.fn(async (url: string) => {
				if (String(url).includes('incident_reports')) {
					return jsonResponse({ incident_reports: incidents });
				}
				if (String(url).includes('organizations')) {
					return jsonResponse({ organizations: [{ id: 1, name: 'Northwind' }] });
				}
				return jsonResponse({});
			})
		);

		await noc.pollAll();
		expect(noc.criticalAlert).toBeNull();

		incidents = [
			{ id: 1, severity: 'critical', subject: 'Already open', organization_id: 1 },
			{ id: 2, severity: 'critical', subject: 'New beacon', organization_id: 1 }
		];
		await noc.pollAll();
		expect(noc.criticalAlert).toEqual([{ id: '2', client: 'Northwind', summary: 'New beacon' }]);

		noc.criticalAlert = null;
		incidents = [
			...incidents,
			{ id: 3, severity: 'high', subject: 'High only', organization_id: 1 }
		];
		await noc.pollAll();
		expect(noc.criticalAlert).toBeNull();
	});

	it('holds a review celebration until the critical alert banner finishes', async () => {
		dashboard.doc = {
			...defaultDocument(),
			feeds: {
				...defaultDocument().feeds,
				reviews: 'https://reviews.example/reviews'
			}
		};
		let reviews: { id: string; author: string; stars: number; text: string; created: string }[] =
			[];
		let incidents: { id: number; severity: string; subject: string; organization_id: number }[] =
			[];
		vi.stubGlobal(
			'fetch',
			vi.fn(async (url: string) => {
				if (String(url).includes('reviews.example')) return jsonResponse({ reviews });
				if (String(url).includes('incident_reports')) {
					return jsonResponse({ incident_reports: incidents });
				}
				return jsonResponse({});
			})
		);
		await noc.pollAll();
		incidents = [{ id: 4, severity: 'critical', subject: 'Hold review', organization_id: 1 }];
		reviews = [
			{
				id: 'r1',
				author: 'Jordan',
				stars: 5,
				text: 'Great',
				created: '2026-12-23T17:04:00Z'
			}
		];
		await noc.pollAll();
		expect(noc.criticalAlert?.[0]?.summary).toBe('Hold review');
		expect(noc.reviewCelebration).toBeNull();
		expect(dashboard.screen).toBe('main');
		await vi.advanceTimersByTimeAsync(8000);
		expect(noc.criticalAlert).toBeNull();
		expect(noc.reviewCelebration?.[0]?.id).toBe('r1');
		expect(dashboard.screen).toBe('main');
	});

	it('skips review confetti when the display prefers reduced motion', () => {
		vi.stubGlobal('matchMedia', (query: string) => ({
			matches: query.includes('prefers-reduced-motion'),
			media: query,
			addEventListener() {},
			removeEventListener() {}
		}));
		expect(prefersReducedMotion()).toBe(true);
	});

	it('still raises the visual alert when sound is muted', async () => {
		dashboard.setAlertMuted(true);
		let incidents: { id: number; severity: string; subject: string; organization_id: number }[] =
			[];
		vi.stubGlobal(
			'fetch',
			vi.fn(async (url: string) => {
				if (String(url).includes('incident_reports')) {
					return jsonResponse({ incident_reports: incidents });
				}
				return jsonResponse({});
			})
		);
		await noc.pollAll();
		incidents = [{ id: 8, severity: 'critical', subject: 'Muted', organization_id: 1 }];
		await noc.pollAll();
		expect(noc.criticalAlert?.[0]?.summary).toBe('Muted');
	});
});
