import { describe, expect, it } from 'vitest';
import { parseBoards } from '$lib/dashboard/boards';
import { parseDocument } from '$lib/dashboard/document';
import { clientOutages, siteMarkers } from '$lib/dashboard/map';
import { relativeTime } from '$lib/dashboard/remote';
import { nextScreen } from '$lib/dashboard/rotation';
import { MSP_SUBREDDIT_FEED } from '$lib/dashboard/types';
import {
	feedTitle,
	parseCalendarEvents,
	parseFeedItems,
	parseRss2Json,
	publicHttpUrl,
	redditFeedTarget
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
		expect(document?.boards.map((board) => board.title)).toEqual([
			'Main',
			'Misc',
			'Map',
			'Feeds',
			'Calendar'
		]);
	});

	it('renames the old Area and Watch boards', () => {
		expect(
			parseBoards([
				{ id: 'main', title: 'Main', visible: true },
				{ id: 'area', title: 'Area', visible: true },
				{ id: 'watch', title: 'Watch', visible: false }
			])?.map((board) => `${board.id}:${board.title}`)
		).toEqual(['main:Main', 'map:Map', 'feeds:Feeds', 'misc:Misc', 'calendar:Calendar']);
	});

	it('rewrites the retired MSP subreddit RSS address', () => {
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
			feeds: { rss: ['https://www.reddit.com/r/msp/.rss'] },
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
				}
			}
		});
		expect(document?.feeds.rss).toEqual([MSP_SUBREDDIT_FEED]);
	});

	it('rejects a board list with every board hidden', () => {
		expect(
			parseBoards([
				{ id: 'main', title: 'Main', visible: false },
				{ id: 'misc', title: 'Misc', visible: false },
				{ id: 'map', title: 'Map', visible: false },
				{ id: 'feeds', title: 'Feeds', visible: false },
				{ id: 'calendar', title: 'Calendar', visible: false }
			])
		).toBeNull();
	});

	it('rotates through the visible boards in config order', () => {
		const boards = [
			{ id: 'main' as const, title: 'Main', visible: true },
			{ id: 'misc' as const, title: 'Misc', visible: false },
			{ id: 'feeds' as const, title: 'Feeds', visible: true }
		];
		expect(nextScreen('main', boards)).toBe('feeds');
		expect(nextScreen('feeds', boards)).toBe('main');
	});

	it('reads RSS titles, descriptions, and the feed name', () => {
		const xml =
			'<rss><channel><title>BleepingComputer</title><item><title>Patch Tuesday</title><link>https://example.test/a</link><description>Updates shipped.</description><pubDate>Tue, 23 Dec 2026 12:00:00 GMT</pubDate><media:thumbnail url="https://example.test/a.jpg"/></item></channel></rss>';
		const rss = parseFeedItems(xml, feedTitle(xml, 'example.test'));
		const atom = parseFeedItems(
			'<feed><entry><title>MSP thread</title><link href="https://example.test/b"/><updated>2026-12-23T12:00:00Z</updated></entry></feed>',
			'reddit.com'
		);
		expect(rss[0]).toMatchObject({
			title: 'Patch Tuesday',
			source: 'BleepingComputer',
			description: 'Updates shipped.',
			thumbnail: 'https://example.test/a.jpg'
		});
		expect(atom[0]?.link).toBe('https://example.test/b');
	});

	it('resolves Reddit pages and the retired RSS address', () => {
		expect(redditFeedTarget('https://www.reddit.com/r/msp')).toBe('https://www.reddit.com/r/msp');
		expect(redditFeedTarget('https://www.reddit.com/r/msp/.rss')).toBe(
			'https://www.reddit.com/r/msp'
		);
		expect(redditFeedTarget('https://old.reddit.com/r/msp/new/.rss')).toBe(
			'https://www.reddit.com/r/msp/new'
		);
		expect(redditFeedTarget('https://example.test/feed.xml')).toBeNull();
		const posts = parseRss2Json(
			{
				status: 'ok',
				feed: { title: 'Managed Service Providers' },
				items: [
					{
						title: 'Securing CIPP',
						link: 'https://www.reddit.com/r/msp/comments/1/securing_cipp/',
						pubDate: '2026-12-22 05:55:55',
						author: '/u/troydotnz',
						content: '<p>Limit CIPP permissions.</p><p>Ask the team first.</p>',
						thumbnail: ''
					}
				]
			},
			'r/msp'
		);
		expect(posts[0]).toMatchObject({
			title: 'Securing CIPP',
			source: 'Managed Service Providers',
			description: 'Limit CIPP permissions. Ask the team first.',
			author: '/u/troydotnz'
		});
	});

	it('reads calendar events and rejects a private feed host', () => {
		const events = parseCalendarEvents(
			'BEGIN:VCALENDAR\nBEGIN:VEVENT\nUID:1\nSUMMARY:On site\nDTSTART:20261223T150000Z\nLOCATION:Rogersville\nEND:VEVENT\nEND:VCALENDAR\n'
		);
		expect(events[0]).toMatchObject({ title: 'On site', location: 'Rogersville' });
		expect(() => publicHttpUrl('file:///etc/passwd')).toThrow(/http/);
	});

	it('colors a site from outages, tickets, and incidents', () => {
		const sites = [
			{
				id: '1',
				name: 'Main office',
				client: 'City of Rogersville',
				address: 'Rogersville',
				lat: 36.4,
				lon: -83
			}
		];
		const [site] = siteMarkers(
			sites,
			[{ client: 'City of Rogersville', online: 4, offline: 2, warning: 0 }],
			[],
			[]
		);
		expect(site?.tone).toBe('critical');
		expect(site?.summary).toContain('2 offline');
		const [outage] = clientOutages(
			[],
			[{ client: 'City of Ozark', online: 1, offline: 3, warning: 0 }],
			[],
			[]
		);
		expect(outage).toMatchObject({ client: 'City of Ozark', mapped: false, offline: 3 });
	});

	it('formats a recent feed time', () => {
		expect(relativeTime('2026-12-23T12:00:00Z', Date.parse('2026-12-23T14:00:00Z'))).toBe('2h');
	});
});
