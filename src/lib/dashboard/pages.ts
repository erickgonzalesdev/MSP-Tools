import {
	NOW_PLAYING_TILE_ID,
	RECOGNITION_TILE_ID,
	REVIEWS_TILE_ID,
	type DashboardPage,
	type DashboardTile
} from './types';

export function defaultPage(): DashboardPage {
	return {
		id: 'main',
		title: 'NOC',
		tiles: [
			zoneTile('zone-network', 'Network', 'network'),
			zoneTile('zone-tickets', 'Tickets & SLA', 'tickets'),
			zoneTile('zone-security', 'Security', 'security'),
			zoneTile('zone-business', 'Business', 'business'),
			nowPlayingTile()
		]
	};
}

export function defaultMiscPage(): DashboardPage {
	return {
		id: 'misc',
		title: 'Misc',
		tiles: [
			{
				id: RECOGNITION_TILE_ID,
				title: 'Technician recognition',
				kind: 'recognition',
				visible: true
			},
			{ id: REVIEWS_TILE_ID, title: 'Google reviews', kind: 'reviews', visible: true }
		]
	};
}

export function nowPlayingTile(): DashboardTile {
	return { id: NOW_PLAYING_TILE_ID, title: 'Now playing', kind: 'media', visible: true };
}

export function migrateBoardTiles(tiles: DashboardTile[]): DashboardTile[] {
	if (!tiles.some((tile) => tile.kind === 'kpi')) return tiles;
	const media = tiles.find((tile) => tile.kind === 'media') ?? nowPlayingTile();
	const zones = defaultPage().tiles.filter((tile) => tile.kind === 'zone');
	return [...zones, media];
}

function zoneTile(
	id: string,
	title: string,
	zone: NonNullable<DashboardTile['zone']>
): DashboardTile {
	return { id, title, kind: 'zone', zone, visible: true };
}
