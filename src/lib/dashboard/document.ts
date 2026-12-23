import { defaultBoards, parseBoards } from './boards';
import { defaultMiscPage, defaultPage, migrateBoardTiles, nowPlayingTile } from './pages';
import { parsePollSchedule } from './pollSchedule';
import {
	DEFAULT_ROTATION_SECONDS,
	LEGACY_MSP_SUBREDDIT_FEED,
	MSP_SUBREDDIT_FEED,
	type Branding,
	type DashboardDocument,
	type DashboardPage,
	type DashboardTile,
	type FeedSettings,
	type LogoPlacement,
	type PageId,
	type RotationSettings
} from './types';

export function defaultBranding(): Branding {
	return {
		logoDataUrl: null,
		logoFile: null,
		logoPlacement: 'start',
		background: null,
		card: null,
		accent: null
	};
}

export function defaultRotation(): RotationSettings {
	return { enabled: false, seconds: DEFAULT_ROTATION_SECONDS };
}

export function defaultFeeds(): FeedSettings {
	return { closedToday: '', reviews: '', rss: [MSP_SUBREDDIT_FEED], calendarIcs: '' };
}

export function defaultDocument(): DashboardDocument {
	return {
		version: 1,
		branding: defaultBranding(),
		boards: defaultBoards(),
		pages: {
			main: defaultPage(),
			misc: defaultMiscPage()
		},
		pollSchedule: null,
		alertMuted: false,
		rotation: defaultRotation(),
		feeds: defaultFeeds()
	};
}

export function parseDocument(raw: unknown): DashboardDocument | null {
	if (!raw || typeof raw !== 'object') return null;
	const value = raw as Record<string, unknown>;
	if (value.version !== 1 || !value.branding) return null;
	const branding = parseBranding(value.branding);
	if (!branding) return null;
	const pages = parsePages(value);
	if (!pages) return null;
	const pollSchedule = parsePollSchedule(value.pollSchedule ?? value.schedule);
	const alertMuted = value.alertMuted === true;
	const rotation = parseRotation(value.rotation);
	if (!rotation) return null;
	const feeds = parseFeeds(value.feeds);
	if (!feeds) return null;
	const boards = parseBoards(value.boards);
	if (!boards) return null;

	return ensurePages({
		version: 1,
		branding,
		boards,
		pages,
		pollSchedule,
		alertMuted,
		rotation,
		feeds
	});
}

export function documentError(raw: unknown): string | null {
	if (!raw || typeof raw !== 'object') return 'The configuration is not a dashboard document.';
	const value = raw as Record<string, unknown>;
	if (value.rotation !== undefined) {
		const rotation = parseRotation(value.rotation);
		if (!rotation) return 'Rotation interval must be a positive number of seconds.';
	}
	if (value.feeds !== undefined && !parseFeeds(value.feeds)) {
		return 'Feed URLs must be empty or http(s) addresses.';
	}
	if (value.boards !== undefined && !parseBoards(value.boards)) {
		return 'Boards must list known board ids, and at least one board must stay visible.';
	}
	return parseDocument(raw) ? null : 'The configuration is not a valid dashboard document.';
}

export function ensurePages(document: DashboardDocument): DashboardDocument {
	const mainTiles = document.pages.main.tiles.some((tile) => tile.kind === 'media')
		? document.pages.main.tiles
		: [...document.pages.main.tiles, nowPlayingTile()];
	const misc = document.pages.misc.tiles.length > 0 ? document.pages.misc : defaultMiscPage();
	return {
		...document,
		pages: {
			main: { ...document.pages.main, id: 'main', tiles: mainTiles },
			misc: { ...misc, id: 'misc' }
		}
	};
}

export function moveTile(
	tiles: DashboardTile[],
	tileId: string,
	direction: -1 | 1
): DashboardTile[] {
	const index = tiles.findIndex((tile) => tile.id === tileId);
	const next = index + direction;
	if (index < 0 || next < 0 || next >= tiles.length) return tiles;
	const copy = tiles.map((tile) => ({ ...tile }));
	const [tile] = copy.splice(index, 1);
	copy.splice(next, 0, tile);
	return copy;
}

function parsePages(value: Record<string, unknown>): DashboardDocument['pages'] | null {
	const pages = value.pages;
	if (pages && typeof pages === 'object') {
		const record = pages as {
			main?: unknown;
			misc?: unknown;
			classic?: unknown;
			wallboard?: unknown;
		};
		const main =
			parsePage(record.main, 'main') ??
			parsePage(record.classic, 'main') ??
			parsePage(record.wallboard, 'main') ??
			parsePage(value.page, 'main');
		if (!main) return null;
		const misc = parsePage(record.misc, 'misc') ?? defaultMiscPage();
		return { main, misc };
	}
	const main = parsePage(value.page, 'main');
	if (!main) return null;
	return { main, misc: defaultMiscPage() };
}

function parseBranding(value: unknown): Branding | null {
	if (!value || typeof value !== 'object') return null;
	const branding = value as Partial<Branding> & { logo?: unknown };
	if (
		branding.logoDataUrl !== undefined &&
		branding.logoDataUrl !== null &&
		typeof branding.logoDataUrl !== 'string'
	) {
		return null;
	}
	if (
		branding.logoFile !== undefined &&
		branding.logoFile !== null &&
		typeof branding.logoFile !== 'string'
	) {
		return null;
	}
	if (branding.logo !== undefined && branding.logo !== null && typeof branding.logo !== 'string') {
		return null;
	}
	if (!isColor(branding.background) || !isColor(branding.card) || !isColor(branding.accent)) {
		return null;
	}
	const logoFile = parseLogoFile(branding.logoFile ?? branding.logo ?? null);
	if (logoFile === undefined) return null;
	return {
		logoDataUrl: branding.logoDataUrl ?? null,
		logoFile,
		logoPlacement: parsePlacement(branding.logoPlacement),
		background: branding.background ?? null,
		card: branding.card ?? null,
		accent: branding.accent ?? null
	};
}

function parseLogoFile(value: unknown): string | null | undefined {
	if (value === null || value === undefined || value === '') return null;
	if (typeof value !== 'string') return undefined;
	if (value.includes('/') || value.includes('\\') || value.includes('..')) return undefined;
	return value;
}

function parsePlacement(value: unknown): LogoPlacement {
	return value === 'center' ? 'center' : 'start';
}

function parsePage(value: unknown, id: PageId): DashboardPage | null {
	if (!value || typeof value !== 'object') return null;
	const page = value as { id?: string; title?: string; tiles?: unknown };
	if (typeof page.title !== 'string' || !Array.isArray(page.tiles)) return null;
	if (
		id === 'main' &&
		page.id !== undefined &&
		page.id !== 'main' &&
		page.id !== 'classic' &&
		page.id !== 'wallboard'
	) {
		return null;
	}
	if (id === 'misc' && page.id !== undefined && page.id !== 'misc') return null;
	const tiles: DashboardTile[] = [];
	for (const item of page.tiles) {
		const tile = parseTile(item, id);
		if (!tile) return null;
		tiles.push(tile);
	}
	if (tiles.length === 0) return null;
	return {
		id,
		title: id === 'main' ? 'NOC' : page.title,
		tiles: id === 'main' ? migrateBoardTiles(tiles) : tiles
	};
}

function parseTile(value: unknown, pageId: PageId): DashboardTile | null {
	if (!value || typeof value !== 'object') return null;
	const tile = value as Partial<DashboardTile>;
	if (typeof tile.id !== 'string' || typeof tile.title !== 'string') return null;
	if (typeof tile.visible !== 'boolean') return null;
	if (tile.stat !== undefined && typeof tile.stat !== 'string') return null;
	if (pageId === 'misc') {
		if (tile.kind !== 'recognition' && tile.kind !== 'reviews') return null;
		return { id: tile.id, title: tile.title, kind: tile.kind, visible: tile.visible };
	}
	if (tile.kind !== 'zone' && tile.kind !== 'kpi' && tile.kind !== 'media') return null;
	if (tile.kind !== 'media' && !isZone(tile.zone)) return null;
	if (tile.zone !== undefined && !isZone(tile.zone)) return null;
	return {
		id: tile.id,
		title: tile.title,
		kind: tile.kind,
		zone: tile.zone,
		stat: tile.stat,
		visible: tile.visible
	};
}

function parseRotation(value: unknown): RotationSettings | null {
	if (value === undefined || value === null) return defaultRotation();
	if (typeof value !== 'object') return null;
	const rotation = value as Partial<RotationSettings>;
	const enabled = rotation.enabled === true;
	const seconds = rotation.seconds === undefined ? DEFAULT_ROTATION_SECONDS : rotation.seconds;
	if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return null;
	return { enabled, seconds };
}

function parseFeeds(value: unknown): FeedSettings | null {
	if (value === undefined || value === null) return defaultFeeds();
	if (typeof value !== 'object') return null;
	const feeds = value as Partial<FeedSettings>;
	const closedToday = feeds.closedToday ?? '';
	const reviews = feeds.reviews ?? '';
	const calendarIcs = feeds.calendarIcs ?? '';
	const rss = feeds.rss === undefined ? [MSP_SUBREDDIT_FEED] : feeds.rss;
	if (!isFeedUrl(closedToday) || !isFeedUrl(reviews) || !isFeedUrl(calendarIcs)) return null;
	if (
		!Array.isArray(rss) ||
		rss.some((url) => typeof url !== 'string' || !isFeedUrl(url) || url.trim() === '')
	) {
		return null;
	}
	return {
		closedToday,
		reviews,
		rss: rss.map((url) =>
			url.trim() === LEGACY_MSP_SUBREDDIT_FEED ? MSP_SUBREDDIT_FEED : url.trim()
		),
		calendarIcs
	};
}

function isFeedUrl(value: unknown): value is string {
	if (typeof value !== 'string') return false;
	if (value.trim() === '') return true;
	try {
		const url = new URL(value);
		return url.protocol === 'http:' || url.protocol === 'https:';
	} catch {
		return false;
	}
}

function isZone(zone: unknown): zone is NonNullable<DashboardTile['zone']> {
	return zone === 'network' || zone === 'tickets' || zone === 'security' || zone === 'business';
}

function isColor(value: unknown): boolean {
	return value === null || value === undefined || (typeof value === 'string' && value.length > 0);
}
