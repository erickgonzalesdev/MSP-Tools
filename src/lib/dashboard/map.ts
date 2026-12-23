import { canonicalClient } from '$lib/clients';
import type { NetworkClientRollup, SecurityIncident, Ticket } from '$lib/types';

export interface MapSite {
	id: string;
	name: string;
	client: string;
	address: string;
	lat: number | null;
	lon: number | null;
}

export type SiteTone = 'ok' | 'warn' | 'critical';

export interface SiteMarker extends MapSite {
	offline: number;
	warning: number;
	overdue: number;
	incidents: number;
	tone: SiteTone;
	summary: string;
}

export interface ClientOutage {
	client: string;
	offline: number;
	warning: number;
	overdue: number;
	incidents: number;
	tone: SiteTone;
	summary: string;
	mapped: boolean;
}

export function siteMarkers(
	sites: MapSite[],
	rollups: NetworkClientRollup[],
	tickets: Ticket[],
	incidents: SecurityIncident[]
): SiteMarker[] {
	return sites.map((site) => {
		const status = clientStatus(site.client, rollups, tickets, incidents);
		return {
			...site,
			client: canonicalClient(site.client),
			...status
		};
	});
}

export function clientOutages(
	sites: MapSite[],
	rollups: NetworkClientRollup[],
	tickets: Ticket[],
	incidents: SecurityIncident[]
): ClientOutage[] {
	const names = new Set<string>();
	for (const rollup of rollups) names.add(canonicalClient(rollup.client));
	for (const ticket of tickets) names.add(canonicalClient(ticket.client));
	for (const incident of incidents) names.add(canonicalClient(incident.client));
	for (const site of sites) names.add(canonicalClient(site.client));

	const mapped = new Set(
		sites
			.filter((site) => site.lat !== null && site.lon !== null)
			.map((site) => canonicalClient(site.client).toLowerCase())
	);

	return [...names]
		.map((client) => {
			const status = clientStatus(client, rollups, tickets, incidents);
			return {
				client,
				...status,
				mapped: mapped.has(client.toLowerCase())
			};
		})
		.filter((row) => row.tone !== 'ok')
		.sort((a, b) => toneRank(a.tone) - toneRank(b.tone) || a.client.localeCompare(b.client));
}

function clientStatus(
	client: string,
	rollups: NetworkClientRollup[],
	tickets: Ticket[],
	incidents: SecurityIncident[]
) {
	const key = canonicalClient(client).toLowerCase();
	const rollup = rollups.find((row) => canonicalClient(row.client).toLowerCase() === key);
	const offline = rollup?.offline ?? 0;
	const warning = rollup?.warning ?? 0;
	const overdue = tickets.filter(
		(ticket) => ticket.overdue && canonicalClient(ticket.client).toLowerCase() === key
	).length;
	const incidentCount = incidents.filter(
		(incident) => canonicalClient(incident.client).toLowerCase() === key
	).length;
	const tone: SiteTone =
		incidentCount > 0 || offline > 0 ? 'critical' : warning > 0 || overdue > 0 ? 'warn' : 'ok';
	const parts = [
		offline ? `${offline} offline` : '',
		warning ? `${warning} warning` : '',
		overdue ? `${overdue} overdue` : '',
		incidentCount ? `${incidentCount} incidents` : ''
	].filter(Boolean);
	return {
		offline,
		warning,
		overdue,
		incidents: incidentCount,
		tone,
		summary: parts.join(' · ') || 'No current outage'
	};
}

function toneRank(tone: SiteTone): number {
	if (tone === 'critical') return 0;
	if (tone === 'warn') return 1;
	return 2;
}
