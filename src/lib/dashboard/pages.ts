import { NOW_PLAYING_TILE_ID, type DashboardPage, type PageId } from './types';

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
				kpiTile('kpi-online', 'Online', 'network', 'Online'),
				kpiTile('kpi-offline', 'Offline', 'network', 'Offline'),
				kpiTile('kpi-warning', 'Warning', 'network', 'Warning'),
				kpiTile('kpi-open', 'Open tickets', 'tickets', 'Open'),
				kpiTile('kpi-overdue', 'Overdue', 'tickets', 'Overdue'),
				kpiTile('kpi-unassigned', 'Unassigned', 'tickets', 'Unassigned'),
				kpiTile('kpi-score', 'Secure Score', 'security', 'Secure Score'),
				kpiTile('kpi-mfa', 'MFA', 'security', 'MFA'),
				kpiTile('kpi-incidents', 'Open incidents', 'security', 'Open incidents'),
				kpiTile('kpi-renewals', 'Renewals ≤45d', 'business', 'Renewals ≤45d'),
				kpiTile('kpi-licenses', 'Licenses', 'business', 'Licenses'),
				kpiTile('kpi-companies', 'Companies', 'business', 'Companies'),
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

function zoneTile(
	id: string,
	title: string,
	zone: NonNullable<DashboardPage['tiles'][number]['zone']>
): DashboardPage['tiles'][number] {
	return { id, title, kind: 'zone', zone, visible: true };
}

function kpiTile(
	id: string,
	title: string,
	zone: NonNullable<DashboardPage['tiles'][number]['zone']>,
	stat: string
): DashboardPage['tiles'][number] {
	return { id, title, kind: 'kpi', zone, stat, visible: true };
}
