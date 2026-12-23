import { lookup } from 'node:dns/promises';
import { readFile, writeFile } from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';

const USER_AGENT = 'AltecNOC/1.0 (dashboard feed reader)';
const FETCH_LIMIT = 4_000_000;

/**
 * @param {string} raw
 * @returns {URL}
 */
export function publicHttpUrl(raw) {
	let url;
	try {
		url = new URL(raw);
	} catch {
		throw Object.assign(new Error('Feed URL must be an http(s) address.'), { status: 400 });
	}
	if (url.protocol !== 'http:' && url.protocol !== 'https:') {
		throw Object.assign(new Error('Feed URL must be an http(s) address.'), { status: 400 });
	}
	if (url.username || url.password) {
		throw Object.assign(new Error('Feed URL must not include credentials.'), { status: 400 });
	}
	return url;
}

/**
 * @param {string} hostname
 */
export async function assertPublicHost(hostname) {
	const host = hostname.replace(/^\[|\]$/g, '').toLowerCase();
	if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) {
		throw Object.assign(new Error('Feed host is not allowed.'), { status: 400 });
	}
	if (net.isIP(host)) {
		if (isPrivateAddress(host)) {
			throw Object.assign(new Error('Feed host is not allowed.'), { status: 400 });
		}
		return;
	}
	const records = await lookup(host, { all: true });
	if (records.length === 0 || records.some((record) => isPrivateAddress(record.address))) {
		throw Object.assign(new Error('Feed host is not allowed.'), { status: 400 });
	}
}

/** @param {string} address */
function isPrivateAddress(address) {
	if (address === '::1' || address === '0.0.0.0') return true;
	if (address.startsWith('127.') || address.startsWith('10.') || address.startsWith('192.168.')) {
		return true;
	}
	if (address.startsWith('169.254.') || address.startsWith('fc') || address.startsWith('fd')) {
		return true;
	}
	const parts = address.split('.').map((part) => Number(part));
	if (parts.length === 4 && parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
	return false;
}

/**
 * @param {string} raw
 * @returns {Promise<string>}
 */
export async function fetchPublicText(raw) {
	const url = publicHttpUrl(raw);
	await assertPublicHost(url.hostname);
	const response = await fetch(url, {
		headers: {
			Accept: 'application/rss+xml, application/atom+xml, text/calendar, text/xml, */*',
			'User-Agent': USER_AGENT
		},
		redirect: 'follow',
		signal: AbortSignal.timeout(15_000)
	});
	if (!response.ok) {
		throw Object.assign(new Error(`Feed returned ${response.status}.`), { status: 502 });
	}
	const buffer = Buffer.from(await response.arrayBuffer());
	if (buffer.length > FETCH_LIMIT) {
		throw Object.assign(new Error('Feed is too large.'), { status: 502 });
	}
	return buffer.toString('utf8');
}

/**
 * @param {string} xml
 * @param {string} source
 */
export function parseFeedItems(xml, source) {
	const blocks = [...xml.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].map((match) => match[0]);
	return blocks.flatMap((block, index) => {
		const title = decodeXml(tagText(block, 'title'));
		if (!title) return [];
		const link = decodeXml(
			tagAttr(block, 'link', 'href') || tagText(block, 'link') || tagText(block, 'guid')
		);
		const published =
			tagText(block, 'pubDate') || tagText(block, 'updated') || tagText(block, 'published') || '';
		return [
			{
				id: `${source}:${link || title}:${index}`,
				title,
				link,
				source,
				published
			}
		];
	});
}

/**
 * @param {string} ics
 */
export function parseCalendarEvents(ics) {
	const unfolded = ics.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '');
	return unfolded
		.split('BEGIN:VEVENT')
		.slice(1)
		.flatMap((chunk, index) => {
			const body = chunk.split('END:VEVENT')[0] ?? '';
			const title = icsField(body, 'SUMMARY');
			const start = icsDate(icsField(body, 'DTSTART'));
			if (!title || !start) return [];
			return [
				{
					id: icsField(body, 'UID') || `ics-${index}`,
					title,
					start,
					end: icsDate(icsField(body, 'DTEND')),
					location: icsField(body, 'LOCATION'),
					client: ''
				}
			];
		})
		.sort((a, b) => a.start.localeCompare(b.start));
}

/** @param {string} xml @param {string} tag */
function tagText(xml, tag) {
	const match = xml.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
	return match ? match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim() : '';
}

/** @param {string} xml @param {string} tag @param {string} attr */
function tagAttr(xml, tag, attr) {
	const match = xml.match(new RegExp(`<${tag}\\b[^>]*\\b${attr}=["']([^"']+)["']`, 'i'));
	return match ? match[1].trim() : '';
}

/** @param {string} value */
function decodeXml(value) {
	return value
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/&amp;/g, '&')
		.replace(/<[^>]+>/g, '')
		.trim();
}

/** @param {string} body @param {string} name */
function icsField(body, name) {
	const match = body.match(new RegExp(`^${name}(?:;[^:]*)?:(.*)$`, 'im'));
	return match ? match[1].trim().replace(/\\n/g, ' ').replace(/\\,/g, ',') : '';
}

/** @param {string} value */
function icsDate(value) {
	if (!value) return '';
	const compact = value.replace(/[^0-9TZ]/g, '');
	if (/^\d{8}$/.test(compact)) {
		return `${compact.slice(0, 4)}-${compact.slice(4, 6)}-${compact.slice(6, 8)}`;
	}
	const match = compact.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/);
	if (!match) return value;
	return `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}${match[7] ?? ''}`;
}

export function haloConfigured() {
	return Boolean(
		process.env.HALO_BASE_URL && process.env.HALO_CLIENT_ID && process.env.HALO_CLIENT_SECRET
	);
}

async function haloToken() {
	const base = haloBase();
	const body = new URLSearchParams({
		grant_type: 'client_credentials',
		client_id: process.env.HALO_CLIENT_ID ?? '',
		client_secret: process.env.HALO_CLIENT_SECRET ?? '',
		scope: 'all'
	});
	if (process.env.HALO_TENANT) body.set('tenant', process.env.HALO_TENANT);
	const response = await fetch(`${base}/auth/token`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
		body,
		signal: AbortSignal.timeout(15_000)
	});
	if (!response.ok) throw new Error(`Halo sign-in returned ${response.status}.`);
	const payload = await response.json();
	if (!payload || typeof payload.access_token !== 'string')
		throw new Error('Halo sign-in returned no token.');
	return payload.access_token;
}

function haloBase() {
	return (process.env.HALO_BASE_URL ?? '').replace(/\/$/, '');
}

/** @param {string} token @param {string} pathname */
async function haloGet(token, pathname) {
	const response = await fetch(`${haloBase()}${pathname}`, {
		headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
		signal: AbortSignal.timeout(20_000)
	});
	if (!response.ok) throw new Error(`Halo returned ${response.status} for ${pathname}.`);
	return response.json();
}

/**
 * @param {string} dir
 */
export async function loadMapSites(dir) {
	if (!haloConfigured()) {
		return {
			configured: false,
			sites: [],
			note: 'Halo site locations need HALO_BASE_URL, HALO_CLIENT_ID, and HALO_CLIENT_SECRET on the config service. The public Halo status feed does not include addresses.'
		};
	}
	try {
		const token = await haloToken();
		const payload = await haloGet(
			token,
			'/api/site?pageinate=true&page_size=200&page_no=1&includeinactive=false'
		);
		const rows = Array.isArray(payload)
			? payload
			: Array.isArray(payload?.sites)
				? payload.sites
				: [];
		const cache = await readGeocodeCache(dir);
		const sites = [];
		for (const row of rows) {
			const site = siteFromHalo(row);
			if (!site) continue;
			if (site.lat === null || site.lon === null) {
				const point = await geocode(site.address, cache);
				if (point) {
					site.lat = point.lat;
					site.lon = point.lon;
				}
			}
			sites.push(site);
		}
		await writeGeocodeCache(dir, cache);
		return {
			configured: true,
			sites,
			note: sites.length === 0 ? 'Halo returned no sites.' : ''
		};
	} catch (error) {
		return {
			configured: true,
			sites: [],
			note: error instanceof Error ? error.message : 'Could not read Halo sites.'
		};
	}
}

/** @param {unknown} row */
function siteFromHalo(row) {
	if (!row || typeof row !== 'object') return null;
	const site = /** @type {Record<string, unknown>} */ (row);
	const name = text(site.name) || text(site.clientsite_name);
	const client = text(site.client_name) || text(site.clientname) || name;
	if (!name || !client) return null;
	const lat = number(site.lat ?? site.latitude);
	const lon = number(site.lon ?? site.longitude ?? site.lng);
	return {
		id: String(site.id ?? `${client}:${name}`),
		name,
		client,
		address: haloAddress(site),
		lat,
		lon
	};
}

/** @param {Record<string, unknown>} site */
function haloAddress(site) {
	const direct = text(site.address) || text(site.delivery_address);
	if (direct) return direct;
	const address = site.delivery_address;
	if (address && typeof address === 'object') {
		const row = /** @type {Record<string, unknown>} */ (address);
		return [row.line1, row.line2, row.line3, row.line4, row.postcode]
			.map(text)
			.filter(Boolean)
			.join(', ');
	}
	return [site.line1, site.town, site.state, site.postcode].map(text).filter(Boolean).join(', ');
}

/**
 * @param {string} calendarIcs
 */
export async function loadCalendar(calendarIcs) {
	if (haloConfigured()) {
		try {
			const token = await haloToken();
			const start = new Date();
			const end = new Date(start.getTime() + 2 * 24 * 60 * 60 * 1000);
			const query = new URLSearchParams({
				start_date: start.toISOString().slice(0, 10),
				end_date: end.toISOString().slice(0, 10)
			});
			const payload = await haloGet(token, `/api/Appointment?${query}`);
			const rows = Array.isArray(payload)
				? payload
				: Array.isArray(payload?.appointments)
					? payload.appointments
					: [];
			const events = rows.flatMap((/** @type {unknown} */ row, /** @type {number} */ index) => {
				if (!row || typeof row !== 'object') return [];
				const item = /** @type {Record<string, unknown>} */ (row);
				const title = text(item.subject) || text(item.summary) || text(item.title);
				const startAt = text(item.start_date) || text(item.startdate) || text(item.start);
				if (!title || !startAt) return [];
				return [
					{
						id: String(item.id ?? `halo-${index}`),
						title,
						start: startAt,
						end: text(item.end_date) || text(item.enddate) || '',
						location: text(item.location) || '',
						client: text(item.client_name) || text(item.client) || ''
					}
				];
			});
			return { source: 'halo', events, note: '' };
		} catch (error) {
			if (!calendarIcs) {
				return {
					source: 'halo',
					events: [],
					note: error instanceof Error ? error.message : 'Could not read the Halo calendar.'
				};
			}
		}
	}
	if (!calendarIcs) {
		return {
			source: 'none',
			events: [],
			note: 'No calendar is connected. Halo appointments are used when HALO_BASE_URL, HALO_CLIENT_ID, and HALO_CLIENT_SECRET are set. Otherwise add a published Outlook or Halo calendar link in Settings.'
		};
	}
	try {
		const events = parseCalendarEvents(await fetchPublicText(calendarIcs));
		return {
			source: 'ics',
			events,
			note: events.length === 0 ? 'The calendar link returned no events.' : ''
		};
	} catch (error) {
		return {
			source: 'ics',
			events: [],
			note: error instanceof Error ? error.message : 'Could not read the calendar link.'
		};
	}
}

/**
 * @param {string[]} urls
 */
export async function loadRss(urls) {
	const items = [];
	const errors = [];
	for (const url of urls) {
		try {
			const xml = await fetchPublicText(url);
			const host = new URL(url).hostname;
			items.push(...parseFeedItems(xml, host));
		} catch (error) {
			errors.push(`${url}: ${error instanceof Error ? error.message : 'Feed failed.'}`);
		}
	}
	items.sort((a, b) => Date.parse(b.published || '') - Date.parse(a.published || '') || 0);
	return { items: items.slice(0, 40), errors };
}

/** @param {unknown} value */
function text(value) {
	return typeof value === 'string' && value.trim() ? value.trim() : '';
}

/** @param {unknown} value */
function number(value) {
	return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** @param {string} dir */
async function readGeocodeCache(dir) {
	try {
		const raw = JSON.parse(await readFile(path.join(dir, 'geocode-cache.json'), 'utf8'));
		return raw && typeof raw === 'object' ? raw : {};
	} catch {
		return {};
	}
}

/**
 * @param {string} dir
 * @param {Record<string, { lat: number, lon: number }>} cache
 */
async function writeGeocodeCache(dir, cache) {
	await writeFile(path.join(dir, 'geocode-cache.json'), JSON.stringify(cache));
}

/**
 * @param {string} address
 * @param {Record<string, { lat: number, lon: number }>} cache
 */
async function geocode(address, cache) {
	if (!address) return null;
	if (cache[address]) return cache[address];
	const url = new URL('https://nominatim.openstreetmap.org/search');
	url.searchParams.set('q', address);
	url.searchParams.set('format', 'json');
	url.searchParams.set('limit', '1');
	const response = await fetch(url, {
		headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
		signal: AbortSignal.timeout(15_000)
	});
	if (!response.ok) return null;
	const rows = await response.json();
	const lat = Number(rows?.[0]?.lat);
	const lon = Number(rows?.[0]?.lon);
	if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
	cache[address] = { lat, lon };
	await new Promise((resolve) => setTimeout(resolve, 1100));
	return cache[address];
}
