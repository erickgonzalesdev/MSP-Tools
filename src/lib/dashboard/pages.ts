import { NOW_PLAYING_TILE_ID, type DashboardPage, type DashboardTile, type PageId } from './types';

export const PAGE_IDS: PageId[] = ['classic', 'wallboard'];

export function defaultPages(): Record<PageId, DashboardPage> {
	return {
		classic: {
			id: 'classic',
			title: 'Classic NOC',
			tiles: [
				zoneTile('zone-network', 'Network', 'network'),
				zoneTile('zone-tickets', 'Tickets & SLA', 'tickets'),
				zoneTile('zone-security', 'Security', 'security'),
				zoneTile('zone-business', 'Business', 'business'),
				nowPlayingTile()
			]
		},
		wallboard: {
			id: 'wallboard',
			title: 'Wallboard',
			tiles: [
				zoneTile('zone-network', 'Network', 'network'),
				zoneTile('zone-tickets', 'Tickets & SLA', 'tickets'),
				zoneTile('zone-security', 'Security', 'security'),
				zoneTile('zone-business', 'Business', 'business'),
				nowPlayingTile()
			]
		}
	};
}

export function pageFromHash(hash: string): PageId {
	const id = hash.replace(/^#\/?/, '').trim();
	return id === 'wallboard' ? 'wallboard' : 'classic';
}

export function hashForPage(pageId: PageId): string {
	return `#/${pageId}`;
}

export function nowPlayingTile(): DashboardPage['tiles'][number] {
	return { id: NOW_PLAYING_TILE_ID, title: 'Now playing', kind: 'media', visible: true };
}

export function migrateWallboardTiles(tiles: DashboardTile[]): DashboardTile[] {
	if (!tiles.some((tile) => tile.kind === 'kpi')) return tiles;
	const media = tiles.find((tile) => tile.kind === 'media') ?? nowPlayingTile();
	const zones = defaultPages().wallboard.tiles.filter((tile) => tile.kind === 'zone');
	return [...zones, media];
}

function zoneTile(
	id: string,
	title: string,
	zone: NonNullable<DashboardPage['tiles'][number]['zone']>
): DashboardPage['tiles'][number] {
	return { id, title, kind: 'zone', zone, visible: true };
}
