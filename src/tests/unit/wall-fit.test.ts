import { describe, expect, it } from 'vitest';
import { isWallFit, physicalScreenSize } from '$lib/dashboard/wallFit';

const base = {
	screenWidth: 1920,
	screenHeight: 1080,
	devicePixelRatio: 1,
	fullscreen: false,
	kiosk: false
};

describe('wall fit', () => {
	it('fits native and scaled 4K viewports', () => {
		expect(
			isWallFit({
				...base,
				innerWidth: 3840,
				innerHeight: 2160,
				screenWidth: 3840,
				screenHeight: 2160
			})
		).toBe(true);
		expect(
			isWallFit({
				...base,
				innerWidth: 2560,
				innerHeight: 1440,
				screenWidth: 2560,
				screenHeight: 1440
			})
		).toBe(true);
		expect(isWallFit({ ...base, innerWidth: 1920, innerHeight: 980 })).toBe(true);
	});

	it('fits a windowed 4K screen even when Windows scaling shrinks the CSS size', () => {
		expect(physicalScreenSize({ screenWidth: 1920, screenHeight: 1080, devicePixelRatio: 2 })).toEqual({
			width: 3840,
			height: 2160
		});
		expect(
			isWallFit({
				innerWidth: 1500,
				innerHeight: 780,
				screenWidth: 1920,
				screenHeight: 1080,
				devicePixelRatio: 2,
				fullscreen: false,
				kiosk: false
			})
		).toBe(true);
		expect(
			isWallFit({
				innerWidth: 1680,
				innerHeight: 820,
				screenWidth: 2560,
				screenHeight: 1440,
				devicePixelRatio: 1.5,
				fullscreen: false,
				kiosk: false
			})
		).toBe(true);
	});

	it('leaves smaller laptop viewports scrollable', () => {
		expect(
			isWallFit({
				...base,
				innerWidth: 1440,
				innerHeight: 900,
				screenWidth: 1440,
				screenHeight: 900
			})
		).toBe(false);
		expect(isWallFit({ ...base, innerWidth: 1280, innerHeight: 800 })).toBe(false);
	});
});
