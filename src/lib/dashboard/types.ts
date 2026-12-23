export type PageId = 'main' | 'misc';
export type BoardId = PageId | 'map' | 'feeds' | 'calendar';
export type ScreenId = BoardId;
export type ZoneId = 'network' | 'tickets' | 'security' | 'business';
export type TileKind = 'zone' | 'kpi' | 'media' | 'recognition' | 'reviews';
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

export interface BoardChoice {
	id: BoardId;
	title: string;
	visible: boolean;
}

export interface Branding {
	logoDataUrl: string | null;
	logoFile: string | null;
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

export interface RotationSettings {
	enabled: boolean;
	seconds: number;
}

export interface FeedSettings {
	closedToday: string;
	reviews: string;
	rss: string[];
	calendarIcs: string;
}

export interface DashboardDocument {
	version: 1;
	branding: Branding;
	boards: BoardChoice[];
	pages: {
		main: DashboardPage;
		misc: DashboardPage;
	};
	pollSchedule: PollSchedule | null;
	alertMuted: boolean;
	rotation: RotationSettings;
	feeds: FeedSettings;
}

export const STORAGE_KEY = 'altec-noc-dashboard';
export const MAX_LOGO_BYTES = 200_000;
export const NOW_PLAYING_TILE_ID = 'media-now-playing';
export const RECOGNITION_TILE_ID = 'misc-recognition';
export const REVIEWS_TILE_ID = 'misc-reviews';
export const DEFAULT_ROTATION_SECONDS = 60;
export const REVIEW_CELEBRATION_MS = 6000;
export const LOGO_FILE_NAME = 'logo.png';
export const MSP_SUBREDDIT_FEED = 'https://www.reddit.com/r/msp';
export const LEGACY_MSP_SUBREDDIT_FEED = 'https://www.reddit.com/r/msp/.rss';
export const BOARD_IDS: BoardId[] = ['main', 'misc', 'map', 'feeds', 'calendar'];
