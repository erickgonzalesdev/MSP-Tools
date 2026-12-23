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

export function siteMarkers(
	sites: MapSite[],
	rollups: NetworkClientRollup[],
	tickets: Ticket[],
	incidents: SecurityIncident[]
): SiteMarker[] {
	return sites.map((site) => {
		const key = canonicalClient(site.client).toLowerCase();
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
			...site,
			client: canonicalClient(site.client),
			offline,
			warning,
			overdue,
			incidents: incidentCount,
			tone,
			summary: parts.join(' · ') || 'No current outage'
		};
	});
}
