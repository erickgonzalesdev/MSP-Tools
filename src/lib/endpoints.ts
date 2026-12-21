// Cloudflare Worker endpoints for the Altec NOC dashboard.
// These match the original single-file HTML reference.

export const ENDPOINTS = {
  ninja: 'https://ninjarmm-mcp.young-math-a33a.workers.dev/status',
  halo: 'https://halopsa-mcp.young-math-a33a.workers.dev/status',
  meraki: 'https://meraki-mcp.young-math-a33a.workers.dev/status',
  peplink: 'https://peplink-mcp.young-math-a33a.workers.dev/status',
  unifi: 'https://unifi-mcp.young-math-a33a.workers.dev/status',
  cipp: 'https://cipp-mcp.young-math-a33a.workers.dev/status',
  huntress: 'https://huntress-mcp.young-math-a33a.workers.dev/api/huntress',
  pax8: 'https://pax8-mcp.young-math-a33a.workers.dev/api/pax8',
} as const;

export type EndpointKey = keyof typeof ENDPOINTS;

export const POLL_MS = 60_000;
