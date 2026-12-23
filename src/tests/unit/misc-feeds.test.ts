import { describe, expect, it } from 'vitest';
import { boardTimeZone, parseClosedToday, parseReviews, withTimeZone } from '$lib/dashboard/feeds';
import { ReviewAlertTracker } from '$lib/dashboard/reviewAlert';
import { nextScreen, rotationDelayMs } from '$lib/dashboard/rotation';

describe('misc feeds and rotation', () => {
	it('parses technician counts and reviews', () => {
		expect(
			parseClosedToday({
				date: '2026-12-23',
				timeZone: 'America/Chicago',
				technicians: [{ name: 'Alex', closedToday: 4, closedWithinSla: 3 }]
			})?.technicians[0]
		).toEqual({ name: 'Alex', closedToday: 4, closedWithinSla: 3 });
		expect(
			parseReviews({
				reviews: [
					{
						id: 'review-1',
						author: 'Jordan',
						stars: 5,
						text: 'Fast and clear.',
						created: '2026-12-23T17:04:00Z'
					}
				]
			})?.[0]?.author
		).toBe('Jordan');
	});

	it('uses the schedule timezone when one is saved', () => {
		expect(boardTimeZone('America/Chicago', 'UTC')).toBe('America/Chicago');
		expect(boardTimeZone(null, 'America/Denver')).toBe('America/Denver');
		expect(withTimeZone('https://halo.example/closed-today', 'America/Chicago')).toContain(
			'timeZone=America%2FChicago'
		);
	});

	it('keeps rotation off by default and switches screens', () => {
		expect(rotationDelayMs({ enabled: false, seconds: 60 })).toBeNull();
		expect(rotationDelayMs({ enabled: true, seconds: 60 })).toBe(60_000);
		expect(rotationDelayMs({ enabled: true, seconds: 120 })).toBe(120_000);
		expect(
			nextScreen('main', [
				{ id: 'main', title: 'Main', visible: true },
				{ id: 'misc', title: 'Misc', visible: true }
			])
		).toBe('misc');
	});

	it('celebrates a new review only after the silent baseline', () => {
		const tracker = new ReviewAlertTracker();
		const first = [
			{
				id: 'a',
				author: 'Jordan',
				stars: 5,
				text: 'Good',
				created: '2026-12-23T17:04:00Z'
			}
		];
		expect(tracker.observe(first)).toEqual([]);
		const second = [
			...first,
			{
				id: 'b',
				author: 'Riley',
				stars: 5,
				text: 'Great',
				created: '2026-12-23T18:00:00Z'
			}
		];
		expect(tracker.observe(second).map((review) => review.id)).toEqual(['b']);
		expect(tracker.observe(second)).toEqual([]);
	});
});
