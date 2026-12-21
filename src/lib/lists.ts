import type {
	Device,
	NetworkClientRollup,
	Renewal,
	SecurityIncident,
	TenantScore,
	Ticket
} from '$lib/types';

export const LIST_LIMIT = 8;

export interface CappedList<T> {
	items: T[];
	remaining: number;
}

export function capList<T>(items: T[], limit = LIST_LIMIT): CappedList<T> {
	return {
		items: items.slice(0, limit),
		remaining: Math.max(0, items.length - limit)
	};
}

const DEVICE_RANK: Record<Device['status'], number> = {
	offline: 0,
	warning: 1,
	unknown: 2,
	online: 3
};

const SEVERITY_RANK: Record<string, number> = {
	critical: 0,
	high: 1,
	medium: 2,
	low: 3
};

export function sortDevices(devices: Device[]): Device[] {
	return [...devices].sort((a, b) => {
		const byStatus = DEVICE_RANK[a.status] - DEVICE_RANK[b.status];
		if (byStatus !== 0) return byStatus;
		const byClient = a.client.localeCompare(b.client);
		if (byClient !== 0) return byClient;
		return a.name.localeCompare(b.name);
	});
}

export function sortTickets(tickets: Ticket[]): Ticket[] {
	return [...tickets].sort((a, b) => {
		const overdueRank = Number(Boolean(b.overdue)) - Number(Boolean(a.overdue));
		if (overdueRank !== 0) return overdueRank;
		const ageA = a.ageDays ?? -1;
		const ageB = b.ageDays ?? -1;
		if (ageA !== ageB) return ageB - ageA;
		return a.summary.localeCompare(b.summary);
	});
}

export function sortIncidents(incidents: SecurityIncident[]): SecurityIncident[] {
	return [...incidents].sort((a, b) => {
		const rankA = SEVERITY_RANK[a.severity?.toLowerCase() ?? ''] ?? 4;
		const rankB = SEVERITY_RANK[b.severity?.toLowerCase() ?? ''] ?? 4;
		if (rankA !== rankB) return rankA - rankB;
		const byClient = a.client.localeCompare(b.client);
		if (byClient !== 0) return byClient;
		return a.summary.localeCompare(b.summary);
	});
}

export function sortRenewals(renewals: Renewal[]): Renewal[] {
	return [...renewals].sort((a, b) => {
		if (a.daysUntil !== b.daysUntil) return a.daysUntil - b.daysUntil;
		const byClient = a.client.localeCompare(b.client);
		if (byClient !== 0) return byClient;
		return a.product.localeCompare(b.product);
	});
}

export function affectedClients(rollups: NetworkClientRollup[]): NetworkClientRollup[] {
	return [...rollups]
		.filter((row) => row.offline > 0 || row.warning > 0)
		.sort((a, b) => {
			if (a.offline !== b.offline) return b.offline - a.offline;
			if (a.warning !== b.warning) return b.warning - a.warning;
			return a.client.localeCompare(b.client);
		});
}

export function sortTenantScores(rows: TenantScore[]): TenantScore[] {
	return [...rows].sort((a, b) => {
		if (a.value !== b.value) return a.value - b.value;
		return a.tenant.localeCompare(b.tenant);
	});
}

export function monitoredTotal(rollups: NetworkClientRollup[]): number {
	return rollups.reduce((sum, row) => sum + row.online + row.offline + row.warning, 0);
}

export function renewalsWithin(renewals: Renewal[], days: number): Renewal[] {
	return renewals.filter((renewal) => renewal.daysUntil <= days);
}
