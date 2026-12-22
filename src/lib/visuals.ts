import type { NetworkClientRollup, Renewal, TenantScore, Tone, ZoneState } from '$lib/types';
import { affectedClients, renewalsWithin, sortTenantScores } from '$lib/lists';

export interface ChartSlice {
	id: string;
	label: string;
	value: number;
	tone: Tone;
}

export function toneClass(tone: Tone | undefined): string {
	if (tone === 'ok') return 'text-emerald-400';
	if (tone === 'warn') return 'text-amber-400';
	if (tone === 'critical') return 'text-red-400';
	return 'text-foreground';
}

export function toneFill(tone: Tone | undefined): string {
	if (tone === 'ok') return '#34d399';
	if (tone === 'warn') return '#fbbf24';
	if (tone === 'critical') return '#f87171';
	return '#94a3b8';
}

function statNumber(zone: ZoneState, label: string): number {
	const value = zone.stats.find((stat) => stat.label === label)?.value;
	return typeof value === 'number' ? value : Number(value) || 0;
}

export function networkMix(zone: ZoneState): ChartSlice[] {
	return [
		{ id: 'online', label: 'Online', value: statNumber(zone, 'Online'), tone: 'ok' },
		{ id: 'offline', label: 'Offline', value: statNumber(zone, 'Offline'), tone: 'critical' },
		{ id: 'warning', label: 'Warning', value: statNumber(zone, 'Warning'), tone: 'warn' }
	];
}

export function ticketPressure(zone: ZoneState): ChartSlice[] {
	return [
		{ id: 'overdue', label: 'Overdue', value: statNumber(zone, 'Overdue'), tone: 'critical' },
		{ id: 'unassigned', label: 'Unassigned', value: statNumber(zone, 'Unassigned'), tone: 'warn' },
		{
			id: 'waiting-us',
			label: 'Waiting on us',
			value: statNumber(zone, 'Waiting on us'),
			tone: 'neutral'
		},
		{
			id: 'waiting-client',
			label: 'Waiting on client',
			value: statNumber(zone, 'Waiting on client'),
			tone: 'neutral'
		},
		{ id: 'on-hold', label: 'On hold', value: statNumber(zone, 'On hold'), tone: 'warn' }
	];
}

export function clientIssueBars(rollups: NetworkClientRollup[], limit = 4): ChartSlice[] {
	return affectedClients(rollups)
		.slice(0, limit)
		.map((row) => ({
			id: row.client,
			label: row.client,
			value: row.offline + row.warning,
			tone: row.offline > 0 ? 'critical' : 'warn'
		}));
}

export function tenantScoreBars(rows: TenantScore[], limit = 4): ChartSlice[] {
	return sortTenantScores(rows)
		.slice(0, limit)
		.map((row) => ({
			id: row.tenant,
			label: row.tenant,
			value: row.value,
			tone: row.value < 50 ? 'critical' : 'warn'
		}));
}

export function renewalUrgency(renewals: Renewal[]): ChartSlice[] {
	const within45 = renewalsWithin(renewals, 45).length;
	const within14 = renewalsWithin(renewals, 14).length;
	return [
		{
			id: 'renew-14',
			label: 'Renewals ≤14d',
			value: within14,
			tone: within14 > 0 ? 'critical' : 'ok'
		},
		{ id: 'renew-45', label: 'Renewals ≤45d', value: within45, tone: within45 > 0 ? 'warn' : 'ok' }
	];
}

export function scoreTone(value: number | null, warnBelow: number, criticalBelow?: number): Tone {
	if (value === null) return 'neutral';
	if (criticalBelow !== undefined && value < criticalBelow) return 'critical';
	if (value < warnBelow) return 'warn';
	return 'ok';
}

export function formatUpdated(value: string | undefined): string | null {
	if (!value) return null;
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return value;
	return date.toLocaleTimeString();
}
