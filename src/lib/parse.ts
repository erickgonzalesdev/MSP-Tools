import { canonicalClient } from '$lib/clients';
import type {
	BusinessSnapshot,
	Device,
	DeviceSource,
	DeviceStatus,
	NetworkClientRollup,
	NetworkSnapshot,
	Renewal,
	SecurityIncident,
	SecuritySnapshot,
	TenantAccessGap,
	TenantScore,
	Ticket,
	TicketSnapshot
} from '$lib/types';

function asRecord(value: unknown): Record<string, unknown> | null {
	return value !== null && typeof value === 'object' && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: null;
}

function asArray(value: unknown): unknown[] {
	return Array.isArray(value) ? value : [];
}

function asString(value: unknown): string | undefined {
	return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function asNumber(value: unknown): number | undefined {
	return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function deviceStatus(value: unknown): DeviceStatus {
	const status = asString(value)?.toLowerCase();
	if (status === 'online' || status === 'offline' || status === 'warning') return status;
	if (status === 'alerting' || status === 'dormant') return 'warning';
	return 'unknown';
}

export function parseNinja(payload: unknown): NetworkSnapshot {
	const root = asRecord(payload);
	const devices: Device[] = asArray(root?.devices).flatMap((item, index) => {
		const row = asRecord(item);
		if (!row) return [];
		return [
			{
				id: `ninja-${row.id ?? index}`,
				name: asString(row.name) ?? `Device ${index + 1}`,
				client: canonicalClient(asString(row.client)),
				status: deviceStatus(row.status),
				lastContact: asString(row.lastContact),
				source: 'ninja' as const,
				role: asString(row.role)
			}
		];
	});

	return summarizeDevices(devices, asString(root?.updated), staleNote(root));
}

function addRollup(
	rollups: Map<string, NetworkClientRollup>,
	client: string,
	counts: Partial<NetworkClientRollup>
) {
	const current = rollups.get(client) ?? { client, online: 0, offline: 0, warning: 0 };
	current.online += counts.online ?? 0;
	current.offline += counts.offline ?? 0;
	current.warning += counts.warning ?? 0;
	rollups.set(client, current);
}

export function parseNetworkOrg(
	payload: unknown,
	source: Exclude<DeviceSource, 'ninja'>
): NetworkSnapshot {
	const root = asRecord(payload);
	const devices: Device[] = [];
	const rollups = new Map<string, NetworkClientRollup>();

	for (const [index, item] of asArray(root?.networks).entries()) {
		const network = asRecord(item);
		if (!network) continue;
		const client = canonicalClient(asString(network.orgName));
		const total = asNumber(network.totalDevices) ?? 0;
		const offlineCount = asNumber(network.offlineCount) ?? 0;
		const listed = asArray(network.offlineDevices);
		const online = Math.max(total - offlineCount, 0);
		let offline = 0;
		let warning = 0;

		if (listed.length === 0 && offlineCount > 0) {
			offline += offlineCount;
			devices.push({
				id: `${source}-${index}-offline`,
				name: `${offlineCount} offline`,
				client,
				status: 'offline',
				source
			});
		} else {
			for (const [deviceIndex, deviceItem] of listed.entries()) {
				const device = asRecord(deviceItem);
				const status = deviceStatus(device?.status ?? 'offline');
				if (status === 'warning') warning += 1;
				else offline += 1;
				devices.push({
					id: `${source}-${index}-${deviceIndex}`,
					name: asString(device?.name) ?? `${client} device ${deviceIndex + 1}`,
					client,
					status,
					source
				});
			}

			const unlisted = Math.max(offlineCount - listed.length, 0);
			if (listed.length > 0 && unlisted > 0) {
				offline += unlisted;
				devices.push({
					id: `${source}-${index}-unlisted`,
					name: `${unlisted} more offline`,
					client,
					status: 'offline',
					source
				});
			}
		}

		if (online > 0) {
			devices.push({
				id: `${source}-${index}-online`,
				name: `${online} online`,
				client,
				status: 'online',
				source
			});
		}

		addRollup(rollups, client, { online, offline, warning });
	}

	const rollupList = [...rollups.values()];
	return {
		devices,
		rollups: rollupList,
		online: rollupList.reduce((sum, row) => sum + row.online, 0),
		offline: rollupList.reduce((sum, row) => sum + row.offline, 0),
		warning: rollupList.reduce((sum, row) => sum + row.warning, 0),
		updated: asString(root?.updated),
		notes: staleNote(root)
	};
}

export function mergeNetwork(parts: Array<NetworkSnapshot | null>): NetworkSnapshot {
	const present = parts.filter((part): part is NetworkSnapshot => part !== null);
	const rollups = new Map<string, NetworkClientRollup>();
	for (const part of present) {
		for (const row of part.rollups) addRollup(rollups, row.client, row);
	}
	const rollupList = [...rollups.values()];
	return {
		devices: present.flatMap((part) => part.devices),
		rollups: rollupList,
		online: rollupList.reduce((sum, row) => sum + row.online, 0),
		offline: rollupList.reduce((sum, row) => sum + row.offline, 0),
		warning: rollupList.reduce((sum, row) => sum + row.warning, 0),
		updated: present
			.map((part) => part.updated)
			.filter(Boolean)
			.sort()
			.at(-1),
		notes: present.flatMap((part) => part.notes)
	};
}

export function parseHalo(payload: unknown): TicketSnapshot {
	const root = asRecord(payload);
	const tickets: Ticket[] = asArray(root?.recentTickets).flatMap((item) => {
		const row = asRecord(item);
		if (!row) return [];
		return [
			{
				id: (row.id as number | string | undefined) ?? 'unknown',
				client: canonicalClient(asString(row.client)),
				summary: asString(row.summary) ?? 'Untitled ticket',
				priority: asString(row.priority),
				overdue: Boolean(row.overdue),
				ageDays: asNumber(row.ageDays),
				status: asString(row.status),
				agent: typeof row.agent === 'string' ? row.agent : null,
				dueIn: asString(row.dueIn),
				onHold: Boolean(row.onHold),
				waitingOnClient: Boolean(row.waitingOnClient)
			}
		];
	});

	return {
		tickets,
		open: asNumber(root?.openCount) ?? tickets.length,
		overdue: asNumber(root?.overdueCount) ?? tickets.filter((ticket) => ticket.overdue).length,
		unassigned: asNumber(root?.unassignedCount) ?? 0,
		waitingOnUs: asNumber(root?.waitingOnUsCount) ?? 0,
		waitingOnClient: asNumber(root?.waitingOnClientCount) ?? 0,
		onHold: asNumber(root?.onHoldCount) ?? tickets.filter((ticket) => ticket.onHold).length,
		inactiveClients: asArray(root?.inactiveClients).flatMap((name) =>
			typeof name === 'string' ? [name] : []
		),
		updated: asString(root?.updated)
	};
}

function parseTenantScores(value: unknown, field: 'securePercent' | 'mfaPercent'): TenantScore[] {
	return asArray(value).flatMap((item) => {
		const row = asRecord(item);
		const tenant = asString(row?.tenant);
		const score = asNumber(row?.[field]);
		if (!tenant || score === undefined) return [];
		return [{ tenant: canonicalClient(tenant), value: score }];
	});
}

function parseAccessGaps(value: unknown): TenantAccessGap[] {
	return asArray(value).flatMap((item) => {
		const row = asRecord(item);
		const tenant = asString(row?.tenant);
		if (!tenant) return [];
		return [{ tenant: canonicalClient(tenant), error: asString(row?.error) }];
	});
}

export function parseCipp(
	payload: unknown
): Pick<
	SecuritySnapshot,
	| 'secureScore'
	| 'mfaPercent'
	| 'lowScoreTenants'
	| 'lowScoreRows'
	| 'lowMfaTenants'
	| 'lowMfaRows'
	| 'noAccess'
	| 'noAccessRows'
	| 'updated'
	| 'notes'
> {
	const root = asRecord(payload);
	const notes: string[] = [];
	const lowScoreRows = parseTenantScores(root?.lowScoreTenants, 'securePercent');
	const lowMfaRows = parseTenantScores(root?.lowMfaTenants, 'mfaPercent');
	const noAccessRows = parseAccessGaps(root?.noAccess);
	if (noAccessRows.length > 0) notes.push(`${noAccessRows.length} tenants without CIPP access`);
	return {
		secureScore: asNumber(root?.avgSecureScore) ?? null,
		mfaPercent: asNumber(root?.avgMfaPercent) ?? null,
		lowScoreTenants: lowScoreRows.length,
		lowScoreRows,
		lowMfaTenants: lowMfaRows.length,
		lowMfaRows,
		noAccess: noAccessRows.length,
		noAccessRows,
		updated: asString(root?.updated),
		notes
	};
}

export function parseHuntress(
	incidentsPayload: unknown,
	organizationsPayload: unknown
): Pick<SecuritySnapshot, 'incidents' | 'openIncidents' | 'criticalIncidents'> {
	const orgs = new Map<number, string>();
	for (const item of asArray(asRecord(organizationsPayload)?.organizations)) {
		const org = asRecord(item);
		const id = asNumber(org?.id);
		const name = asString(org?.name);
		if (id !== undefined && name) orgs.set(id, canonicalClient(name));
	}

	const incidents: SecurityIncident[] = asArray(
		asRecord(incidentsPayload)?.incident_reports
	).flatMap((item) => {
		const row = asRecord(item);
		if (!row) return [];
		const orgId = asNumber(row.organization_id);
		const fromBody = asString(row.body)
			?.match(/Organization:\s*(.+)/)?.[1]
			?.trim();
		return [
			{
				id: (row.id as number | string | undefined) ?? 'unknown',
				client: canonicalClient((orgId !== undefined ? orgs.get(orgId) : undefined) ?? fromBody),
				summary: asString(row.subject) ?? asString(row.summary) ?? 'Huntress incident',
				severity: asString(row.severity),
				status: asString(row.status),
				platform: asString(row.platform),
				sentAt: asString(row.sent_at)
			}
		];
	});

	return {
		incidents,
		openIncidents: incidents.filter((incident) => incident.status !== 'closed').length,
		criticalIncidents: incidents.filter((incident) =>
			['critical', 'high'].includes(incident.severity?.toLowerCase() ?? '')
		).length
	};
}

export function parsePax8(
	companiesPayload: unknown,
	subscriptionsPayload: unknown
): BusinessSnapshot {
	const companies = asArray(asRecord(companiesPayload)?.content).flatMap((item) => {
		const row = asRecord(item);
		return row ? [row] : [];
	});
	const companyNames = new Map<string, string>();
	for (const company of companies) {
		const id = asString(company.id);
		if (id) companyNames.set(id, canonicalClient(asString(company.name)));
	}

	const now = Date.now();
	const renewals: Renewal[] = [];
	let licenses = 0;

	for (const item of asArray(asRecord(subscriptionsPayload)?.content)) {
		const row = asRecord(item);
		if (!row) continue;
		const status = asString(row.status)?.toLowerCase();
		if (status && status !== 'active') continue;
		const quantity = asNumber(row.quantity) ?? 0;
		licenses += quantity;
		const commitment = asRecord(row.commitment);
		const endDate = asString(commitment?.endDate);
		if (!endDate) continue;
		const end = Date.parse(endDate);
		if (!Number.isFinite(end)) continue;
		const daysUntil = Math.ceil((end - now) / 86_400_000);
		if (daysUntil > 45) continue;
		const companyId = asString(row.companyId) ?? '';
		renewals.push({
			id: asString(row.id) ?? `${companyId}-${endDate}`,
			client: companyNames.get(companyId) ?? 'Unknown',
			product: asString(row.productName) ?? 'Subscription',
			quantity,
			endDate,
			daysUntil
		});
	}

	renewals.sort((a, b) => a.daysUntil - b.daysUntil);

	return {
		companies: companies.filter((company) => asString(company.status)?.toLowerCase() !== 'deleted')
			.length,
		licenses,
		renewals
	};
}

function summarizeDevices(
	devices: Device[],
	updated: string | undefined,
	notes: string[]
): NetworkSnapshot {
	const rollups = new Map<string, NetworkClientRollup>();
	for (const device of devices) {
		addRollup(rollups, device.client, {
			online: device.status === 'online' ? 1 : 0,
			offline: device.status === 'offline' ? 1 : 0,
			warning: device.status === 'warning' ? 1 : 0
		});
	}
	const rollupList = [...rollups.values()];
	return {
		devices,
		rollups: rollupList,
		online: rollupList.reduce((sum, row) => sum + row.online, 0),
		offline: rollupList.reduce((sum, row) => sum + row.offline, 0),
		warning: rollupList.reduce((sum, row) => sum + row.warning, 0),
		updated,
		notes
	};
}

function staleNote(root: Record<string, unknown> | null): string[] {
	const hidden = asNumber(root?.staleHidden) ?? 0;
	const days = asNumber(root?.staleDays);
	if (hidden <= 0) return [];
	return [`${hidden} stale hidden${days ? ` (${days}d)` : ''}`];
}
