import { beforeEach, describe, expect, it } from 'vitest';
import { defaultDocument, parseDocument } from '$lib/dashboard/document';
import { defaultPages, pageFromHash } from '$lib/dashboard/pages';
import { applyBranding } from '$lib/dashboard/theme';
import { STORAGE_KEY } from '$lib/dashboard/types';
import { dashboard } from '$lib/stores/dashboard.svelte';

describe('dashboard pages', () => {
	it('loads classic and wallboard pages with default tiles', () => {
		const pages = defaultPages();
		expect(pages.classic.tiles.map((tile) => tile.id)).toEqual([
			'zone-network',
			'zone-tickets',
			'zone-security',
			'zone-business',
			'media-now-playing'
		]);
		expect(pages.wallboard.tiles.map((tile) => tile.id)).toEqual([
			'zone-network',
			'zone-tickets',
			'zone-security',
			'zone-business',
			'media-now-playing'
		]);
		expect(pages.wallboard.tiles.every((tile) => tile.kind !== 'kpi')).toBe(true);
	});

	it('defaults an empty hash to the classic page', () => {
		expect(pageFromHash('')).toBe('classic');
		expect(pageFromHash('#/')).toBe('classic');
		expect(pageFromHash('#/wallboard')).toBe('wallboard');
	});
});

describe('dashboard branding and editing', () => {
	beforeEach(() => {
		localStorage.clear();
		window.location.hash = '';
		document.documentElement.removeAttribute('style');
		dashboard.doc = defaultDocument();
		dashboard.pageId = 'classic';
		dashboard.editing = false;
		dashboard.logoError = null;
		dashboard.importError = null;
	});

	it('applies saved theme colors to document variables', () => {
		applyBranding({
			logoDataUrl: null,
			logoPlacement: 'start',
			background: '#102030',
			card: '#203040',
			accent: '#40a0ff'
		});
		expect(document.documentElement.style.getPropertyValue('--background')).toBe('#102030');
		expect(document.documentElement.style.getPropertyValue('--card')).toBe('#203040');
		expect(document.documentElement.style.getPropertyValue('--primary')).toBe('#40a0ff');
	});

	it('hides and reorders tiles, then restores them after reload', () => {
		dashboard.setTileVisible('zone-business', false);
		dashboard.moveTile('zone-security', -1);
		expect(dashboard.visibleTiles.map((tile) => tile.id)).toEqual([
			'zone-network',
			'zone-security',
			'zone-tickets',
			'media-now-playing'
		]);

		dashboard.doc = defaultDocument();
		dashboard.load();
		expect(dashboard.page.tiles.map((tile) => tile.id)).toEqual([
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
		expect(localStorage.getItem(STORAGE_KEY)).toContain('zone-security');
	});

	it('exports and imports branding and layouts', () => {
		dashboard.setBranding({ accent: '#22c55e', background: '#052e16' });
		dashboard.setTileVisible('zone-tickets', false);
		const exported = dashboard.exportJson();

		dashboard.doc = defaultDocument();
		expect(dashboard.importJson(exported)).toBe(true);
		expect(dashboard.doc.branding.accent).toBe('#22c55e');
		expect(
			dashboard.doc.pages.classic.tiles.find((tile) => tile.id === 'zone-tickets')?.visible
		).toBe(false);
	});

	it('rejects an oversized logo and keeps the previous logo', async () => {
		dashboard.setBranding({ logoDataUrl: 'data:image/png;base64,abc' });
		const file = new File([new Uint8Array(200_001)], 'logo.png', { type: 'image/png' });
		await dashboard.setLogo(file);
		expect(dashboard.logoError).toContain('200 KB');
		expect(dashboard.doc.branding.logoDataUrl).toBe('data:image/png;base64,abc');
	});

	it('rejects an invalid import document', () => {
		expect(parseDocument({ version: 2 })).toBeNull();
		expect(dashboard.importJson('{"nope":true}')).toBe(false);
	});

	it('migrates a saved KPI wallboard to zone overview panels', () => {
		const saved = defaultDocument();
		saved.pages.wallboard.tiles = [
			{
				id: 'kpi-online',
				title: 'Online',
				kind: 'kpi',
				zone: 'network',
				stat: 'Online',
				visible: true
			},
			{ id: 'media-now-playing', title: 'Now playing', kind: 'media', visible: false }
		];
		const parsed = parseDocument(saved);
		expect(parsed?.pages.wallboard.tiles.map((tile) => tile.id)).toEqual([
			'zone-network',
			'zone-tickets',
			'zone-security',
			'zone-business',
			'media-now-playing'
		]);
		expect(parsed?.pages.wallboard.tiles.at(-1)?.visible).toBe(false);
	});

	it('loads an older document without logo placement, schedule, or mute', () => {
		const saved = defaultDocument();
		const legacy = {
			version: 1,
			branding: {
				logoDataUrl: null,
				background: null,
				card: null,
				accent: null
			},
			pages: saved.pages
		};
		const parsed = parseDocument(legacy);
		expect(parsed?.branding.logoPlacement).toBe('start');
		expect(parsed?.pollSchedule).toBeNull();
		expect(parsed?.alertMuted).toBe(false);
	});

	it('exports and imports center logo placement', () => {
		dashboard.setBranding({ logoPlacement: 'center' });
		const exported = dashboard.exportJson();
		dashboard.doc = defaultDocument();
		expect(dashboard.importJson(exported)).toBe(true);
		expect(dashboard.doc.branding.logoPlacement).toBe('center');
	});

	it('keeps a saved logo placement after reload', () => {
		dashboard.setBranding({ logoPlacement: 'center' });
		dashboard.doc = defaultDocument();
		dashboard.load();
		expect(dashboard.doc.branding.logoPlacement).toBe('center');
	});

	it('keeps alert mute after reload', () => {
		dashboard.setAlertMuted(true);
		dashboard.doc = defaultDocument();
		dashboard.load();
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
		expect(
			dashboard.setPollSchedule({
				start: '08:00',
				end: '17:00',
				days: [1],
				timeZone: 'Not/AZone'
			})
		).toBe(false);
		expect(dashboard.doc.pollSchedule?.timeZone).toBe('America/Chicago');
	});

	it('exports and imports the workday schedule', () => {
		dashboard.setPollSchedule({
			start: '07:30',
			end: '16:30',
			days: [1, 2, 3, 4, 5],
			timeZone: 'America/Chicago'
		});
		const exported = dashboard.exportJson();
		dashboard.doc = defaultDocument();
		expect(dashboard.importJson(exported)).toBe(true);
		expect(dashboard.doc.pollSchedule).toEqual({
			start: '07:30',
			end: '16:30',
			days: [1, 2, 3, 4, 5],
			timeZone: 'America/Chicago'
		});
	});

	it('adds the now-playing tile to a saved layout that does not have one', () => {
		const saved = defaultDocument();
		saved.pages.classic.tiles = saved.pages.classic.tiles.filter((tile) => tile.kind !== 'media');
		saved.pages.wallboard.tiles = saved.pages.wallboard.tiles.filter(
			(tile) => tile.kind !== 'media'
		);
		const parsed = parseDocument(saved);
		expect(parsed?.pages.classic.tiles.at(-1)?.id).toBe('media-now-playing');
		expect(parsed?.pages.wallboard.tiles.at(-1)?.id).toBe('media-now-playing');
	});
});
