import { defaultPage, migrateBoardTiles, nowPlayingTile } from './pages';
import { parsePollSchedule } from './pollSchedule';
import type {
	Branding,
	DashboardDocument,
	DashboardPage,
	DashboardTile,
	LogoPlacement
} from './types';

export function defaultBranding(): Branding {
	return {
		logoDataUrl: null,
		logoPlacement: 'start',
		background: null,
		card: null,
		accent: null
	};
}

export function defaultDocument(): DashboardDocument {
	return {
		version: 1,
		branding: defaultBranding(),
		page: defaultPage(),
		pollSchedule: null,
		alertMuted: false
	};
}

export function parseDocument(raw: unknown): DashboardDocument | null {
	if (!raw || typeof raw !== 'object') return null;
	const value = raw as Partial<DashboardDocument> & { pages?: unknown };
	if (value.version !== 1 || !value.branding) return null;
	const branding = parseBranding(value.branding);
	if (!branding) return null;
	const page = parseBoard(value.page, value.pages);
	if (!page) return null;
	const pollSchedule = parsePollSchedule(value.pollSchedule);
	const alertMuted = value.alertMuted === true;

	return ensureNowPlaying({ version: 1, branding, page, pollSchedule, alertMuted });
}

export function ensureNowPlaying(document: DashboardDocument): DashboardDocument {
	if (document.page.tiles.some((tile) => tile.kind === 'media')) return document;
	return {
		...document,
		page: { ...document.page, tiles: [...document.page.tiles, nowPlayingTile()] }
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

function parseBoard(page: unknown, pages: unknown): DashboardPage | null {
	const direct = parsePage(page);
	if (direct) return direct;
	if (!pages || typeof pages !== 'object') return null;
	const legacy = pages as { classic?: unknown; wallboard?: unknown; main?: unknown };
	return parsePage(legacy.main) ?? parsePage(legacy.classic) ?? parsePage(legacy.wallboard);
}

function parseBranding(value: unknown): Branding | null {
	if (!value || typeof value !== 'object') return null;
	const branding = value as Partial<Branding>;
	if (branding.logoDataUrl !== null && typeof branding.logoDataUrl !== 'string') return null;
	if (!isColor(branding.background) || !isColor(branding.card) || !isColor(branding.accent)) {
		return null;
	}
	return {
		logoDataUrl: branding.logoDataUrl ?? null,
		logoPlacement: parsePlacement(branding.logoPlacement),
		background: branding.background ?? null,
		card: branding.card ?? null,
		accent: branding.accent ?? null
	};
}

function parsePlacement(value: unknown): LogoPlacement {
	return value === 'center' ? 'center' : 'start';
}

function parsePage(value: unknown): DashboardPage | null {
	if (!value || typeof value !== 'object') return null;
	const page = value as Partial<DashboardPage>;
	if (typeof page.title !== 'string' || !Array.isArray(page.tiles)) return null;
	if (page.id !== 'main' && page.id !== 'classic' && page.id !== 'wallboard') return null;
	const tiles: DashboardTile[] = [];
	for (const item of page.tiles) {
		const tile = parseTile(item);
		if (!tile) return null;
		tiles.push(tile);
	}
	if (tiles.length === 0) return null;
	return { id: 'main', title: 'NOC', tiles: migrateBoardTiles(tiles) };
}

function parseTile(value: unknown): DashboardTile | null {
	if (!value || typeof value !== 'object') return null;
	const tile = value as Partial<DashboardTile>;
	if (typeof tile.id !== 'string' || typeof tile.title !== 'string') return null;
	if (tile.kind !== 'zone' && tile.kind !== 'kpi' && tile.kind !== 'media') return null;
	if (tile.kind !== 'media' && !isZone(tile.zone)) return null;
	if (tile.zone !== undefined && !isZone(tile.zone)) return null;
	if (typeof tile.visible !== 'boolean') return null;
	if (tile.stat !== undefined && typeof tile.stat !== 'string') return null;
	return {
		id: tile.id,
		title: tile.title,
		kind: tile.kind,
		zone: tile.zone,
		stat: tile.stat,
		visible: tile.visible
	};
}

function isZone(zone: unknown): zone is NonNullable<DashboardTile['zone']> {
	return zone === 'network' || zone === 'tickets' || zone === 'security' || zone === 'business';
}

function isColor(value: unknown): boolean {
	return value === null || value === undefined || (typeof value === 'string' && value.length > 0);
}
