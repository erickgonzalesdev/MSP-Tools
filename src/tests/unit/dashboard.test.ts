import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryConfigBackend } from '$lib/dashboard/configBackend';
import { defaultYamlConfig, parseYamlConfig } from '$lib/dashboard/configYaml';
import { defaultDocument, parseDocument } from '$lib/dashboard/document';
import { defaultPage } from '$lib/dashboard/pages';
import { applyBranding } from '$lib/dashboard/theme';
import { STORAGE_KEY } from '$lib/dashboard/types';
import { dashboard, flushDashboardWrites } from '$lib/stores/dashboard.svelte';

let backend = new MemoryConfigBackend();

describe('dashboard board', () => {
	it('loads one board with the zone tiles and now playing', () => {
		const page = defaultPage();
		expect(page.tiles.map((tile) => tile.id)).toEqual([
			'zone-network',
			'zone-tickets',
			'zone-security',
			'zone-business',
			'media-now-playing'
		]);
		expect(page.title).toBe('NOC');
	});
});

describe('dashboard branding and editing', () => {
	beforeEach(async () => {
		localStorage.clear();
		window.location.hash = '';
		document.documentElement.removeAttribute('style');
		backend = new MemoryConfigBackend();
		dashboard.useBackend(backend);
		dashboard.doc = defaultDocument();
		dashboard.screen = 'main';
		dashboard.editing = false;
		dashboard.settingsOpen = false;
		dashboard.logoError = null;
		dashboard.configError = null;
		dashboard.scheduleError = null;
		await dashboard.load();
		await flushDashboardWrites();
	});

	it('applies saved theme colors to document variables', () => {
		applyBranding({
			logoDataUrl: null,
			logoFile: null,
			logoPlacement: 'start',
			background: '#102030',
			card: '#203040',
			accent: '#40a0ff'
		});
		expect(document.documentElement.style.getPropertyValue('--background')).toBe('#102030');
		expect(document.documentElement.style.getPropertyValue('--card')).toBe('#203040');
		expect(document.documentElement.style.getPropertyValue('--primary')).toBe('#40a0ff');
	});

	it('hides and reorders tiles, then restores them after reload', async () => {
		dashboard.setTileVisible('zone-business', false);
		dashboard.moveTile('zone-security', -1);
		await flushDashboardWrites();
		expect(dashboard.visibleTiles.map((tile) => tile.id)).toEqual([
			'zone-network',
			'zone-security',
			'zone-tickets',
			'media-now-playing'
		]);

		dashboard.doc = defaultDocument();
		await dashboard.load();
		expect(dashboard.doc.pages.main.tiles.map((tile) => tile.id)).toEqual([
			'zone-network',
			'zone-security',
			'zone-tickets',
			'zone-business',
			'media-now-playing'
		]);
		expect(dashboard.visibleTiles.map((tile) => tile.id)).toEqual([
			'zone-network',
			'zone-security',
			'zone-tickets',
			'media-now-playing'
		]);
		expect(backend.yaml).toContain('zone-security');
	});

	it('saves branding and layouts in dashboard.yaml', async () => {
		dashboard.setBranding({ accent: '#22c55e', background: '#052e16' });
		dashboard.setTileVisible('zone-tickets', false);
		await flushDashboardWrites();
		const saved = parseYamlConfig(backend.yaml ?? '');
		expect(saved.document?.branding.accent).toBe('#22c55e');
		expect(
			saved.document?.pages.main.tiles.find((tile) => tile.id === 'zone-tickets')?.visible
		).toBe(false);
	});

	it('rejects an oversized logo and keeps the previous logo', async () => {
		dashboard.setBranding({ logoDataUrl: 'data:image/png;base64,abc', logoFile: 'logo.png' });
		const file = new File([new Uint8Array(200_001)], 'logo.png', { type: 'image/png' });
		await dashboard.setLogo(file);
		expect(dashboard.logoError).toContain('200 KB');
		expect(dashboard.doc.branding.logoDataUrl).toBe('data:image/png;base64,abc');
	});

	it('rejects invalid YAML and keeps the last valid configuration', async () => {
		dashboard.setBranding({ accent: '#22c55e' });
		await flushDashboardWrites();
		expect(await dashboard.saveYaml('rotation:\n  seconds: 0\n')).toBe(false);
		expect(dashboard.doc.branding.accent).toBe('#22c55e');
		expect(dashboard.configError).toBeTruthy();
		expect(parseYamlConfig(':::').document).toBeNull();
	});

	it('loads rotation and feed defaults from a minimal YAML file', () => {
		const parsed = parseYamlConfig(`
version: 1
branding:
  logo: null
  logoPlacement: start
  background: null
  card: null
  accent: null
pages:
  main:
    id: main
    title: NOC
    tiles:
      - id: zone-network
        title: Network
        kind: zone
        zone: network
        visible: true
`);
		expect(parsed.document?.rotation).toEqual({ enabled: false, seconds: 60 });
		expect(parsed.document?.feeds).toEqual({
			closedToday: '',
			reviews: '',
			rss: ['https://www.reddit.com/r/msp/.rss'],
			calendarIcs: ''
		});
		expect(parsed.document?.pages.misc.tiles.map((tile) => tile.kind)).toEqual([
			'recognition',
			'reviews'
		]);
	});

	it('migrates a saved browser document into YAML once', async () => {
		backend.yaml = null;
		localStorage.setItem(
			STORAGE_KEY,
			JSON.stringify({
				version: 1,
				branding: defaultDocument().branding,
				page: defaultPage(),
				pollSchedule: null,
				alertMuted: true
			})
		);
		await dashboard.load();
		await flushDashboardWrites();
		expect(dashboard.doc.alertMuted).toBe(true);
		expect(dashboard.doc.pages.misc.id).toBe('misc');
		expect(backend.yaml).toContain('misc');
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1 }));
		dashboard.doc = defaultDocument();
		await dashboard.load();
		expect(dashboard.doc.alertMuted).toBe(true);
	});

	it('migrates a saved two-page document to the main board', () => {
		const legacy = {
			version: 1,
			branding: defaultDocument().branding,
			pages: {
				classic: {
					id: 'classic',
					title: 'Classic NOC',
					tiles: defaultPage().tiles.map((tile) =>
						tile.id === 'zone-tickets' ? { ...tile, visible: false } : tile
					)
				},
				wallboard: {
					id: 'wallboard',
					title: 'Wallboard',
					tiles: [
						{
							id: 'kpi-online',
							title: 'Online',
							kind: 'kpi',
							zone: 'network',
							stat: 'Online',
							visible: true
						}
					]
				}
			}
		};
		const parsed = parseDocument(legacy);
		expect(parsed?.pages.main.id).toBe('main');
		expect(parsed?.pages.main.title).toBe('NOC');
		expect(parsed?.pages.main.tiles.find((tile) => tile.id === 'zone-tickets')?.visible).toBe(
			false
		);
		expect(parsed?.pages.main.tiles.map((tile) => tile.id)).toContain('media-now-playing');
	});

	it('loads an older document without logo placement, schedule, or mute', () => {
		const saved = defaultDocument();
		const parsed = parseDocument({
			version: 1,
			branding: {
				logoDataUrl: null,
				background: null,
				card: null,
				accent: null
			},
			page: saved.pages.main
		});
		expect(parsed?.branding.logoPlacement).toBe('start');
		expect(parsed?.pollSchedule).toBeNull();
		expect(parsed?.alertMuted).toBe(false);
	});

	it('keeps a saved logo placement after reload', async () => {
		dashboard.setBranding({ logoPlacement: 'center' });
		await flushDashboardWrites();
		dashboard.doc = defaultDocument();
		await dashboard.load();
		expect(dashboard.doc.branding.logoPlacement).toBe('center');
	});

	it('keeps alert mute after reload', async () => {
		dashboard.setAlertMuted(true);
		await flushDashboardWrites();
		dashboard.doc = defaultDocument();
		await dashboard.load();
		expect(dashboard.doc.alertMuted).toBe(true);
	});

	it('rejects an invalid schedule and keeps the previous one', () => {
		expect(
			dashboard.setPollSchedule({
				start: '08:00',
				end: '17:00',
				days: [1, 2, 3, 4, 5],
				timeZone: 'America/Chicago'
			})
		).toBe(true);
		expect(
			dashboard.setPollSchedule({
				start: '08:00',
				end: '08:00',
				days: [1],
				timeZone: 'America/Chicago'
			})
		).toBe(false);
		expect(dashboard.doc.pollSchedule?.end).toBe('17:00');
	});

	it('hides and reorders Misc tiles and keeps that layout after reload', async () => {
		dashboard.showScreen('misc');
		dashboard.setTileVisible('misc-reviews', false);
		dashboard.moveTile('misc-reviews', -1);
		await flushDashboardWrites();
		dashboard.showScreen('main');
		await dashboard.load();
		expect(dashboard.doc.pages.misc.tiles.map((tile) => tile.id)).toEqual([
			'misc-reviews',
			'misc-recognition'
		]);
		expect(dashboard.doc.pages.misc.tiles.find((tile) => tile.id === 'misc-reviews')?.visible).toBe(
			false
		);
	});

	it('adds the now-playing tile to a saved layout that does not have one', () => {
		const saved = defaultDocument();
		saved.pages.main.tiles = saved.pages.main.tiles.filter((tile) => tile.kind !== 'media');
		const parsed = parseDocument(saved);
		expect(parsed?.pages.main.tiles.at(-1)?.id).toBe('media-now-playing');
	});

	it('writes the default YAML document', () => {
		expect(defaultYamlConfig()).toContain('rotation:');
	});
});
