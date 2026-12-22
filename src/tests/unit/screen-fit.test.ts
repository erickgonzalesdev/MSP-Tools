import { describe, expect, it } from 'vitest';
import { measureScreenFit, usesFittedLayout } from '$lib/dashboard/screenFit';

describe('screen fit', () => {
	it('fits laptop and scaled 4K windows, and leaves edit mode on the normal page', () => {
		expect(usesFittedLayout(false, false)).toBe(true);
		expect(usesFittedLayout(true, false)).toBe(false);
		expect(
			measureScreenFit({ innerWidth: 1366, innerHeight: 768, editing: false, panelOpen: false })
				.fitted
		).toBe(true);
		expect(
			measureScreenFit({ innerWidth: 1920, innerHeight: 1080, editing: false, panelOpen: false })
				.fitted
		).toBe(true);
		expect(
			measureScreenFit({ innerWidth: 1366, innerHeight: 768, editing: true, panelOpen: false })
				.fitted
		).toBe(false);
	});

	it('keeps headline type readable and fills leftover zone space with rows', () => {
		const laptop = measureScreenFit({
			innerWidth: 1366,
			innerHeight: 768,
			editing: false,
			panelOpen: false,
			chromeHeight: 168
		});
		const desktop = measureScreenFit({
			innerWidth: 1600,
			innerHeight: 900,
			editing: false,
			panelOpen: false,
			chromeHeight: 188
		});
		const wall = measureScreenFit({
			innerWidth: 3840,
			innerHeight: 2160,
			editing: false,
			panelOpen: false
		});
		expect(laptop.kpiPx).toBeGreaterThanOrEqual(22);
		expect(wall.kpiPx).toBeGreaterThan(laptop.kpiPx);
		expect(laptop.listLimit).toBeGreaterThan(1);
		expect(laptop.showCharts).toBe(true);
		expect(laptop.shortRows).toBe(false);
		expect(desktop.listLimit).toBeGreaterThanOrEqual(3);
		expect(desktop.sideRows).toBeGreaterThanOrEqual(4);
		expect(desktop.showDetails).toBe(true);
		expect(wall.listLimit).toBeGreaterThan(laptop.listLimit);
		expect(wall.showCharts).toBe(true);
		expect(wall.showDetails).toBe(true);
		expect(laptop.logoPx).toBeGreaterThan(40);
		expect(wall.logoPx).toBeGreaterThan(laptop.logoPx);
	});

	it('hides charts on a very small window and keeps a single named row', () => {
		const small = measureScreenFit({
			innerWidth: 640,
			innerHeight: 640,
			editing: false,
			panelOpen: false
		});
		expect(small.fitted).toBe(true);
		expect(small.stack).toBe(true);
		expect(small.showCharts).toBe(false);
		expect(small.listLimit).toBeGreaterThanOrEqual(1);
		expect(small.kpiPx).toBeGreaterThanOrEqual(22);
	});
});
