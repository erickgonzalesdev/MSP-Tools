// Cloudflare Worker endpoints for the Altec NOC dashboard.
// Resource paths are required where the Worker root only returns an index or rejects the request.

export const ENDPOINTS = {
	ninja: 'https://ninjarmm-mcp.young-math-a33a.workers.dev/status',
	halo: 'https://halopsa-mcp.young-math-a33a.workers.dev/status',
	meraki: 'https://meraki-mcp.young-math-a33a.workers.dev/status',
	peplink: 'https://peplink-mcp.young-math-a33a.workers.dev/status',
	unifi: 'https://unifi-mcp.young-math-a33a.workers.dev/status',
	cipp: 'https://cipp-mcp.young-math-a33a.workers.dev/status',
	huntress: 'https://huntress-mcp.young-math-a33a.workers.dev/api/huntress',
	huntressOrganizations:
		'https://huntress-mcp.young-math-a33a.workers.dev/api/huntress/organizations?limit=100',
	huntressIncidents:
		'https://huntress-mcp.young-math-a33a.workers.dev/api/huntress/incident_reports?status=sent&limit=100',
	pax8: 'https://pax8-mcp.young-math-a33a.workers.dev/api/pax8',
	pax8Companies: 'https://pax8-mcp.young-math-a33a.workers.dev/api/pax8/companies?page=0&size=200',
	pax8Subscriptions:
		'https://pax8-mcp.young-math-a33a.workers.dev/api/pax8/subscriptions?page=0&size=200'
} as const;

export type EndpointKey = keyof typeof ENDPOINTS;

export const POLL_MS = 60_000;
