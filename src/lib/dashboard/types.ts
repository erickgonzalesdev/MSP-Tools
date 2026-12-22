export type PageId = 'classic' | 'wallboard';
export type ZoneId = 'network' | 'tickets' | 'security' | 'business';
export type TileKind = 'zone' | 'kpi' | 'media';
export type LogoPlacement = 'start' | 'center';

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
	logoPlacement: LogoPlacement;
	background: string | null;
	card: string | null;
	accent: string | null;
}

export interface PollSchedule {
	start: string;
	end: string;
	days: number[];
	timeZone: string;
}

export interface DashboardDocument {
	version: 1;
	branding: Branding;
	pages: Record<PageId, DashboardPage>;
	pollSchedule: PollSchedule | null;
	alertMuted: boolean;
}

export const STORAGE_KEY = 'altec-noc-dashboard';
export const MAX_LOGO_BYTES = 200_000;
export const NOW_PLAYING_TILE_ID = 'media-now-playing';
