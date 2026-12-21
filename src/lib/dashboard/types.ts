export type PageId = 'classic' | 'wallboard';
export type ZoneId = 'network' | 'tickets' | 'security' | 'business';
export type TileKind = 'zone' | 'kpi' | 'media';

export interface DashboardTile {
	id: string;
	title: string;
	kind: TileKind;
	zone?: ZoneId;
	stat?: string;
	visible: boolean;
}

export interface DashboardPage {
	id: PageId;
	title: string;
	tiles: DashboardTile[];
}

export interface Branding {
	logoDataUrl: string | null;
	background: string | null;
	card: string | null;
	accent: string | null;
}

export interface DashboardDocument {
	version: 1;
	branding: Branding;
	pages: Record<PageId, DashboardPage>;
}

export const STORAGE_KEY = 'altec-noc-dashboard';
export const MAX_LOGO_BYTES = 200_000;
export const NOW_PLAYING_TILE_ID = 'media-now-playing';
