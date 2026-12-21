// Shared types for the NOC dashboard.
// Expand these as the real Worker response shapes are confirmed.

export type DeviceStatus = 'online' | 'offline' | 'warning' | 'unknown';

export interface Device {
  id: string;
  name: string;
  client?: string;
  status: DeviceStatus;
  lastContact?: string;
  source: 'ninja' | 'meraki' | 'peplink' | 'unifi';
}

export interface Ticket {
  id: number | string;
  client?: string;
  summary: string;
  priority?: string;
  overdue?: boolean;
  ageDays?: number;
  status?: string;
}

export interface ZoneStats {
  label: string;
  value: string | number;
  tone?: 'ok' | 'warn' | 'critical' | 'neutral';
}

export interface ZoneState {
  loading: boolean;
  error?: string;
  stats: ZoneStats[];
  devices?: Device[];
  tickets?: Ticket[];
  raw?: unknown;
}
