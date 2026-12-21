// Simple Svelte 5 rune store for NOC data.
// Polls the Worker endpoints and keeps zone state.

import { ENDPOINTS, POLL_MS } from '$lib/endpoints';
import type { ZoneState, Device, Ticket } from '$lib/types';

function emptyZone(): ZoneState {
  return { loading: true, stats: [] };
}

class NocStore {
  network = $state<ZoneState>(emptyZone());
  tickets = $state<ZoneState>(emptyZone());
  security = $state<ZoneState>(emptyZone());
  business = $state<ZoneState>(emptyZone());

  private timer: ReturnType<typeof setInterval> | null = null;

  start() {
    this.pollAll();
    this.timer = setInterval(() => this.pollAll(), POLL_MS);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  async pollAll() {
    await Promise.all([
      this.pollNetwork(),
      this.pollTickets(),
      this.pollSecurity(),
      this.pollBusiness(),
    ]);
  }

  private async fetchJson(url: string): Promise<unknown> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return res.json();
  }

  private async pollNetwork() {
    try {
      const [ninja, meraki, peplink, unifi] = await Promise.all([
        this.fetchJson(ENDPOINTS.ninja).catch(() => null),
        this.fetchJson(ENDPOINTS.meraki).catch(() => null),
        this.fetchJson(ENDPOINTS.peplink).catch(() => null),
        this.fetchJson(ENDPOINTS.unifi).catch(() => null),
      ]);

      // Placeholder parsing — replace with real shape from the Workers.
      const devices: Device[] = [];
      const online = devices.filter((d) => d.status === 'online').length;
      const offline = devices.filter((d) => d.status === 'offline').length;

      this.network = {
        loading: false,
        stats: [
          { label: 'Online', value: online, tone: 'ok' },
          { label: 'Offline', value: offline, tone: offline > 0 ? 'critical' : 'ok' },
        ],
        devices,
        raw: { ninja, meraki, peplink, unifi },
      };
    } catch (e) {
      this.network = { loading: false, error: String(e), stats: [] };
    }
  }

  private async pollTickets() {
    try {
      const halo = await this.fetchJson(ENDPOINTS.halo);
      const tickets: Ticket[] = [];

      this.tickets = {
        loading: false,
        stats: [
          { label: 'Open', value: tickets.length },
          { label: 'Overdue', value: tickets.filter((t) => t.overdue).length, tone: 'warn' },
        ],
        tickets,
        raw: halo,
      };
    } catch (e) {
      this.tickets = { loading: false, error: String(e), stats: [] };
    }
  }

  private async pollSecurity() {
    try {
      const [cipp, huntress] = await Promise.all([
        this.fetchJson(ENDPOINTS.cipp).catch(() => null),
        this.fetchJson(ENDPOINTS.huntress).catch(() => null),
      ]);

      this.security = {
        loading: false,
        stats: [
          { label: 'Secure Score', value: '—' },
          { label: 'Incidents', value: 0 },
        ],
        raw: { cipp, huntress },
      };
    } catch (e) {
      this.security = { loading: false, error: String(e), stats: [] };
    }
  }

  private async pollBusiness() {
    try {
      const pax8 = await this.fetchJson(ENDPOINTS.pax8);

      this.business = {
        loading: false,
        stats: [
          { label: 'Renewals', value: '—' },
          { label: 'Licenses', value: '—' },
        ],
        raw: pax8,
      };
    } catch (e) {
      this.business = { loading: false, error: String(e), stats: [] };
    }
  }
}

export const noc = new NocStore();
