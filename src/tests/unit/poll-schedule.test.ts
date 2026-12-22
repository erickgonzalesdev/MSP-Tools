import { describe, expect, it } from 'vitest';
import {
	isInsideSchedule,
	parsePollSchedule,
	pollStatusText,
	scheduleError,
	shouldAutoPoll
} from '$lib/dashboard/pollSchedule';
import type { PollSchedule } from '$lib/dashboard/types';

const weekday: PollSchedule = {
	start: '08:00',
	end: '17:00',
	days: [1, 2, 3, 4, 5],
	timeZone: 'America/Chicago'
};

const overnight: PollSchedule = {
	start: '22:00',
	end: '06:00',
	days: [1],
	timeZone: 'America/Chicago'
};

describe('poll schedule', () => {
	it('treats a missing schedule as continuous polling', () => {
		expect(parsePollSchedule(undefined)).toBeNull();
		expect(shouldAutoPoll(false, null, new Date('2026-12-22T03:00:00Z'))).toBe(true);
		expect(shouldAutoPoll(true, null, new Date('2026-12-22T15:00:00Z'))).toBe(false);
	});

	it('rejects an invalid time, equal start and end, and an invalid timezone', () => {
		expect(scheduleError({ ...weekday, start: '25:00' })).toMatch(/valid times/);
		expect(scheduleError({ ...weekday, end: '08:00' })).toMatch(/different/);
		expect(scheduleError({ ...weekday, timeZone: 'Not/AZone' })).toMatch(/timezone/);
	});

	it('accepts an overnight window', () => {
		expect(scheduleError(overnight)).toBeNull();
		expect(parsePollSchedule(overnight)).toEqual(overnight);
	});

	it('polls inside the saved Chicago window and stops outside it', () => {
		// Tuesday 2026-12-22 10:00 America/Chicago is 16:00 UTC.
		expect(isInsideSchedule(weekday, new Date('2026-12-22T16:00:00Z'))).toBe(true);
		// Tuesday 20:00 Chicago is 02:00 UTC Wednesday.
		expect(isInsideSchedule(weekday, new Date('2026-12-23T02:00:00Z'))).toBe(false);
		// Saturday afternoon is outside the weekday window.
		expect(isInsideSchedule(weekday, new Date('2026-12-26T18:00:00Z'))).toBe(false);
	});

	it('keeps an overnight Monday window open after midnight', () => {
		// Monday 23:00 Chicago.
		expect(isInsideSchedule(overnight, new Date('2026-12-22T05:00:00Z'))).toBe(true);
		// Tuesday 01:00 Chicago, still inside Monday's overnight window.
		expect(isInsideSchedule(overnight, new Date('2026-12-22T07:00:00Z'))).toBe(true);
		// Tuesday 07:00 Chicago is after the overnight end.
		expect(isInsideSchedule(overnight, new Date('2026-12-22T13:00:00Z'))).toBe(false);
	});

	it('names the next start while polling is outside hours', () => {
		const text = pollStatusText(false, weekday, new Date('2026-12-23T02:00:00Z'));
		expect(text).toContain('outside hours');
		expect(text).toContain('8:00 AM');
	});
});
