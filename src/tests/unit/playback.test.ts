import { describe, expect, it } from 'vitest';
import { clampVolume, desktopMediaAvailable } from '$lib/media/playback';

describe('desktop media availability', () => {
	it('treats the unit-test browser as a web build', () => {
		expect(desktopMediaAvailable()).toBe(false);
	});

	it('clamps volume to a whole percent from 0 to 100', () => {
		expect(clampVolume(-4)).toBe(0);
		expect(clampVolume(40.4)).toBe(40);
		expect(clampVolume(140)).toBe(100);
		expect(clampVolume(Number.NaN)).toBe(0);
	});
});
