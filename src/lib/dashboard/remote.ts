import { isTauriRuntime } from './configBackend';
import type { MapSite } from './map';

export interface NewsItem {
	id: string;
	title: string;
	link: string;
	source: string;
	published: string;
	description: string;
	thumbnail: string;
	author: string;
}

export interface SiteWeather {
	lat: number;
	lon: number;
	temperature: number | null;
	wind: number | null;
	label: string;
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

export async function loadWeather(
	points: { lat: number; lon: number }[]
): Promise<{ weather: SiteWeather[] }> {
	return readJson('/api/weather', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ points })
	});
}

export function relativeTime(published: string, now = Date.now()): string {
	const stamp = Date.parse(published);
	if (!Number.isFinite(stamp)) return published;
	const minutes = Math.round((now - stamp) / 60_000);
	if (minutes < 1) return 'just now';
	if (minutes < 60) return `${minutes}m`;
	const hours = Math.round(minutes / 60);
	if (hours < 48) return `${hours}h`;
	return `${Math.round(hours / 24)}d`;
}

export function safeHttpUrl(value: string): string {
	try {
		const url = new URL(value);
		return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
	} catch {
		return '';
	}
}
