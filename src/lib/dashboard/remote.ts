import { isTauriRuntime } from './configBackend';
import type { MapSite } from './area';

export interface NewsItem {
	id: string;
	title: string;
	link: string;
	source: string;
	published: string;
}

export interface CalendarEvent {
	id: string;
	title: string;
	start: string;
	end: string;
	location: string;
	client: string;
}

async function readJson<T>(path: string, init?: RequestInit): Promise<T> {
	const response = await fetch(path, init);
	if (!response.ok) {
		const message = await response.text();
		throw new Error(message || `Request failed for ${path}`);
	}
	return (await response.json()) as T;
}

export async function loadNews(urls: string[]): Promise<{ items: NewsItem[]; errors: string[] }> {
	if (isTauriRuntime() && window.location.protocol === 'tauri:') {
		throw new Error('News feeds load through the dashboard config service.');
	}
	return readJson('/api/rss', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ urls })
	});
}

export async function loadMap(): Promise<{ configured: boolean; sites: MapSite[]; note: string }> {
	return readJson('/api/map');
}

export async function loadCalendar(): Promise<{
	source: string;
	events: CalendarEvent[];
	note: string;
}> {
	return readJson('/api/calendar');
}
