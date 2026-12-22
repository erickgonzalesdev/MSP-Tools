import { defaultPages, migrateWallboardTiles, nowPlayingTile, PAGE_IDS } from './pages';
import { parsePollSchedule } from './pollSchedule';
import type {
	Branding,
	DashboardDocument,
	DashboardPage,
	DashboardTile,
	LogoPlacement,
	PageId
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
		pages: defaultPages(),
		pollSchedule: null,
		alertMuted: false
	};
}

export function parseDocument(raw: unknown): DashboardDocument | null {
	if (!raw || typeof raw !== 'object') return null;
	const value = raw as Partial<DashboardDocument>;
	if (value.version !== 1 || !value.branding || !value.pages) return null;
	const branding = parseBranding(value.branding);
	if (!branding) return null;
	const pollSchedule = parsePollSchedule(value.pollSchedule);
	const alertMuted = value.alertMuted === true;

	const pages = {} as Record<PageId, DashboardPage>;
	for (const pageId of PAGE_IDS) {
		const page = parsePage(value.pages[pageId], pageId);
		if (!page) return null;
		pages[pageId] = page;
	}

	return ensureNowPlaying(
		migrateWallboard({ version: 1, branding, pages, pollSchedule, alertMuted })
	);
}

export function migrateWallboard(document: DashboardDocument): DashboardDocument {
	return {
		...document,
		pages: {
			...document.pages,
			wallboard: {
				...document.pages.wallboard,
				tiles: migrateWallboardTiles(document.pages.wallboard.tiles)
			}
		}
	};
}

export function ensureNowPlaying(document: DashboardDocument): DashboardDocument {
	const pages = { ...document.pages };
	for (const pageId of PAGE_IDS) {
		const page = pages[pageId];
		if (page.tiles.some((tile) => tile.kind === 'media')) continue;
		pages[pageId] = { ...page, tiles: [...page.tiles, nowPlayingTile()] };
	}
	return { ...document, pages };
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

function parsePage(value: unknown, pageId: PageId): DashboardPage | null {
	if (!value || typeof value !== 'object') return null;
	const page = value as Partial<DashboardPage>;
	if (page.id !== pageId || typeof page.title !== 'string' || !Array.isArray(page.tiles)) {
		return null;
	}
	const tiles: DashboardTile[] = [];
	for (const item of page.tiles) {
		const tile = parseTile(item);
		if (!tile) return null;
		tiles.push(tile);
	}
	if (tiles.length === 0) return null;
	return { id: pageId, title: page.title, tiles };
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
