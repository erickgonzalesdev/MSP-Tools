import type { PollSchedule } from './types';

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const DEFAULT_SCHEDULE_DAYS = [1, 2, 3, 4, 5];

export function browserTimeZone(): string {
	try {
		return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
	} catch {
		return 'UTC';
	}
}

export function isValidTimeZone(timeZone: string): boolean {
	if (!timeZone) return false;
	try {
		Intl.DateTimeFormat('en-US', { timeZone });
		return true;
	} catch {
		return false;
	}
}

export function parseClock(value: string): number | null {
	if (!TIME_PATTERN.test(value)) return null;
	const [hour, minute] = value.split(':').map((part) => Number(part));
	return hour * 60 + minute;
}

export function scheduleError(schedule: PollSchedule): string | null {
	if (parseClock(schedule.start) === null || parseClock(schedule.end) === null) {
		return 'Start and end must be valid times.';
	}
	if (schedule.start === schedule.end) return 'End time must be different from the start time.';
	if (!Array.isArray(schedule.days) || schedule.days.length === 0) {
		return 'Choose at least one day.';
	}
	if (schedule.days.some((day) => !Number.isInteger(day) || day < 0 || day > 6)) {
		return 'Days must be weekdays.';
	}
	if (!isValidTimeZone(schedule.timeZone)) return 'Choose a valid timezone.';
	return null;
}

export function parsePollSchedule(value: unknown): PollSchedule | null {
	if (value === null || value === undefined) return null;
	if (!value || typeof value !== 'object') return null;
	const schedule = value as Partial<PollSchedule>;
	if (typeof schedule.start !== 'string' || typeof schedule.end !== 'string') return null;
	if (typeof schedule.timeZone !== 'string' || !Array.isArray(schedule.days)) return null;
	const days = schedule.days.filter((day): day is number => Number.isInteger(day));
	const parsed: PollSchedule = {
		start: schedule.start,
		end: schedule.end,
		days: [...new Set(days)].sort((a, b) => a - b),
		timeZone: schedule.timeZone
	};
	return scheduleError(parsed) ? null : parsed;
}

interface ZonedClock {
	day: number;
	minutes: number;
}

export function zonedClock(now: Date, timeZone: string): ZonedClock {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone,
		weekday: 'short',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	}).formatToParts(now);
	const weekday = parts.find((part) => part.type === 'weekday')?.value ?? 'Sun';
	const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? '0');
	const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? '0');
	const day = WEEKDAYS.indexOf(weekday);
	return { day: day < 0 ? 0 : day, minutes: hour * 60 + minute };
}

export function isInsideSchedule(schedule: PollSchedule, now: Date): boolean {
	const start = parseClock(schedule.start);
	const end = parseClock(schedule.end);
	if (start === null || end === null) return false;
	const clock = zonedClock(now, schedule.timeZone);
	if (start < end) {
		return schedule.days.includes(clock.day) && clock.minutes >= start && clock.minutes < end;
	}
	if (schedule.days.includes(clock.day) && clock.minutes >= start) return true;
	const yesterday = (clock.day + 6) % 7;
	return schedule.days.includes(yesterday) && clock.minutes < end;
}

export function shouldAutoPoll(paused: boolean, schedule: PollSchedule | null, now: Date): boolean {
	if (paused) return false;
	if (!schedule) return true;
	return isInsideSchedule(schedule, now);
}

function formatClock(minutes: number, dayOffset: number, now: Date, timeZone: string): string {
	const hour = Math.floor(minutes / 60);
	const minute = minutes % 60;
	const stamp = new Date(Date.UTC(2026, 0, 4, hour, minute));
	const time = new Intl.DateTimeFormat('en-US', {
		hour: 'numeric',
		minute: '2-digit',
		timeZone: 'UTC'
	}).format(stamp);
	if (dayOffset === 0) return time;
	const probe = new Date(now.getTime() + dayOffset * 24 * 60 * 60 * 1000);
	return `${WEEKDAYS[zonedClock(probe, timeZone).day]} ${time}`;
}

export function nextScheduleChange(schedule: PollSchedule, now: Date): string {
	const start = parseClock(schedule.start) ?? 0;
	const end = parseClock(schedule.end) ?? 0;
	const inside = isInsideSchedule(schedule, now);
	if (inside) {
		const clock = zonedClock(now, schedule.timeZone);
		if (start < end || clock.minutes < end) return formatClock(end, 0, now, schedule.timeZone);
		return formatClock(end, 1, now, schedule.timeZone);
	}
	for (let offset = 0; offset < 8; offset += 1) {
		const probe = new Date(now.getTime() + offset * 24 * 60 * 60 * 1000);
		const clock = zonedClock(probe, schedule.timeZone);
		if (!schedule.days.includes(clock.day)) continue;
		if (offset === 0 && clock.minutes >= start) continue;
		return formatClock(start, offset, now, schedule.timeZone);
	}
	return schedule.start;
}

export function pollStatusText(paused: boolean, schedule: PollSchedule | null, now: Date): string {
	if (paused) return 'Polling paused';
	if (!schedule) return 'Polling every 60s';
	if (isInsideSchedule(schedule, now)) {
		return `Polling live until ${nextScheduleChange(schedule, now)}`;
	}
	return `Polling outside hours · starts ${nextScheduleChange(schedule, now)}`;
}
