import { describe, expect, it } from 'vitest';
import { desktopMediaAvailable } from '$lib/media/playback';

describe('desktop media availability', () => {
	it('treats the unit-test browser as a web build', () => {
		expect(desktopMediaAvailable()).toBe(false);
	});
});
