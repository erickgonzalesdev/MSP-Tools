import { describe, expect, it } from 'vitest';
import {
	canonicalClient,
	inactiveClientSet,
	isInactiveClient,
	normalizeClientName
} from '$lib/clients';

describe('client aliases and inactive filtering', () => {
	it('normalizes punctuation and case', () => {
		expect(normalizeClientName('  Ever Frame Steel, LLC ')).toBe('ever frame steel llc');
	});

	it('maps known org aliases to one display name', () => {
		expect(canonicalClient('Ever Frame Steel, LLC')).toBe('EverFrame Steel');
		expect(canonicalClient('H4H')).toBe('Habitat for Humanity');
		expect(canonicalClient('SBJ (Daily Events)')).toBe('Springfield Business Journal');
		expect(canonicalClient('BCFO-TitleWorks')).toBe('BCFO TitleWorks');
		expect(canonicalClient('EverFrame Steel')).toBe('EverFrame Steel');
	});

	it('hides inactive clients after aliasing', () => {
		const inactive = inactiveClientSet(['Halo Extra Client']);
		expect(isInactiveClient('McCoy Auto', inactive)).toBe(true);
		expect(isInactiveClient('Premier Sports Cars', inactive)).toBe(true);
		expect(isInactiveClient('Halo Extra Client', inactive)).toBe(true);
		expect(isInactiveClient('Thompson Sales', inactive)).toBe(false);
		expect(isInactiveClient('Christian County Emergency Services 911', inactive)).toBe(true);
	});
});
