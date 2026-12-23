import { describe, expect, it } from 'vitest';
import { siteMarkers } from '$lib/dashboard/area';
import { parseBoards } from '$lib/dashboard/boards';
import { parseDocument } from '$lib/dashboard/document';
import { nextScreen } from '$lib/dashboard/rotation';
import { MSP_SUBREDDIT_FEED } from '$lib/dashboard/types';
import {
	parseCalendarEvents,
	parseFeedItems,
	publicHttpUrl
} from '../../../server/remote-feeds.mjs';

describe('boards and feeds', () => {
	it('defaults missing boards and adds the MSP subreddit feed', () => {
		const document = parseDocument({
			version: 1,
			branding: {
				logoDataUrl: null,
				logoFile: null,
				logoPlacement: 'start',
				background: null,
				card: null,
				accent: null
			},
			pages: {
				main: {
					id: 'main',
					title: 'NOC',
					tiles: [
						{
							id: 'zone-network',
							title: 'Network',
							kind: 'zone',
							zone: 'network',
							visible: true
						}
					]
				},
				misc: {
					id: 'misc',
					title: 'Misc',
					tiles: [{ id: 'misc-reviews', title: 'Google reviews', kind: 'reviews', visible: true }]
				}
			}
		});
		expect(document?.feeds.rss).toEqual([MSP_SUBREDDIT_FEED]);
		expect(document?.boards.map((board) => board.id)).toEqual([
			'main',
			'misc',
			'area',
			'watch',
			'calendar'
		]);
	});

	it('rejects a board list with every board hidden', () => {
		expect(
			parseBoards([
				{ id: 'main', title: 'Main', visible: false },
				{ id: 'misc', title: 'Misc', visible: false },
				{ id: 'area', title: 'Area', visible: false },
				{ id: 'watch', title: 'Watch', visible: false },
				{ id: 'calendar', title: 'Calendar', visible: false }
			])
		).toBeNull();
	});

	it('rotates through the visible boards in config order', () => {
		const boards = [
			{ id: 'main' as const, title: 'Main', visible: true },
			{ id: 'misc' as const, title: 'Misc', visible: false },
			{ id: 'watch' as const, title: 'Watch', visible: true }
		];
		expect(nextScreen('main', boards)).toBe('watch');
		expect(nextScreen('watch', boards)).toBe('main');
	});

	it('reads RSS and Atom titles', () => {
		const rss = parseFeedItems(
			'<rss><channel><item><title>Patch Tuesday</title><link>https://example.test/a</link><pubDate>Tue, 23 Dec 2026 12:00:00 GMT</pubDate></item></channel></rss>',
			'example.test'
		);
		const atom = parseFeedItems(
			'<feed><entry><title>MSP thread</title><link href="https://example.test/b"/><updated>2026-12-23T12:00:00Z</updated></entry></feed>',
			'reddit.com'
		);
		expect(rss[0]?.title).toBe('Patch Tuesday');
		expect(atom[0]?.link).toBe('https://example.test/b');
	});

	it('reads calendar events and rejects a private feed host', () => {
		const events = parseCalendarEvents(
			'BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:1\nSUMMARY:On site\nDTSTART:20261223T150000Z\nLOCATION:Rogersville\nEND:VEVENT\nEND:VCALENDAR\n'
		);
		expect(events[0]).toMatchObject({ title: 'On site', location: 'Rogersville' });
		expect(() => publicHttpUrl('file:///etc/passwd')).toThrow(/http/);
	});

	it('colors a site from outages, tickets, and incidents', () => {
		const [site] = siteMarkers(
			[
				{
					id: '1',
					name: 'Main office',
					client: 'City of Rogersville',
					address: 'Rogersville',
					lat: 36.4,
					lon: -83
				}
			],
			[{ client: 'City of Rogersville', online: 4, offline: 2, warning: 0 }],
			[],
			[]
		);
		expect(site?.tone).toBe('critical');
		expect(site?.summary).toContain('2 offline');
	});
});
