export interface TechnicianClose {
	name: string;
	closedToday: number;
	closedWithinSla: number;
}

export interface ClosedTodayFeed {
	date: string | null;
	timeZone: string | null;
	technicians: TechnicianClose[];
}

export interface GoogleReview {
	id: string;
	author: string;
	stars: number;
	text: string;
	created: string;
}

export function boardTimeZone(
	scheduleTimeZone: string | null | undefined,
	fallback: string
): string {
	return scheduleTimeZone && scheduleTimeZone.trim() ? scheduleTimeZone : fallback;
}

export function withTimeZone(url: string, timeZone: string): string {
	const parsed = new URL(url);
	if (!parsed.searchParams.has('timeZone')) parsed.searchParams.set('timeZone', timeZone);
	return parsed.toString();
}

export function parseClosedToday(raw: unknown): ClosedTodayFeed | null {
	if (!raw || typeof raw !== 'object') return null;
	const value = raw as { date?: unknown; timeZone?: unknown; technicians?: unknown };
	if (!Array.isArray(value.technicians)) return null;
	const technicians: TechnicianClose[] = [];
	for (const item of value.technicians) {
		if (!item || typeof item !== 'object') return null;
		const row = item as Partial<TechnicianClose>;
		if (typeof row.name !== 'string' || row.name.trim() === '') return null;
		if (!isCount(row.closedToday) || !isCount(row.closedWithinSla)) return null;
		technicians.push({
			name: row.name,
			closedToday: row.closedToday,
			closedWithinSla: row.closedWithinSla
		});
	}
	return {
		date: typeof value.date === 'string' ? value.date : null,
		timeZone: typeof value.timeZone === 'string' ? value.timeZone : null,
		technicians
	};
}

export function parseReviews(raw: unknown): GoogleReview[] | null {
	if (!raw || typeof raw !== 'object') return null;
	const value = raw as { reviews?: unknown };
	if (!Array.isArray(value.reviews)) return null;
	const reviews: GoogleReview[] = [];
	for (const item of value.reviews) {
		if (!item || typeof item !== 'object') return null;
		const review = item as Partial<GoogleReview>;
		if (typeof review.id !== 'string' || review.id.trim() === '') return null;
		if (typeof review.author !== 'string') return null;
		if (typeof review.stars !== 'number' || !Number.isFinite(review.stars)) return null;
		if (typeof review.text !== 'string') return null;
		if (typeof review.created !== 'string') return null;
		reviews.push({
			id: review.id,
			author: review.author,
			stars: review.stars,
			text: review.text,
			created: review.created
		});
	}
	return reviews;
}

function isCount(value: unknown): value is number {
	return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}
