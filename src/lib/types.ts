// Shared types for the NOC dashboard.

export type DeviceStatus = 'online' | 'offline' | 'warning' | 'unknown';
export type DeviceSource = 'ninja' | 'meraki' | 'peplink' | 'unifi';
export type Tone = 'ok' | 'warn' | 'critical' | 'neutral';

export interface Device {
	id: string;
	name: string;
	client: string;
	status: DeviceStatus;
	lastContact?: string;
	source: DeviceSource;
	role?: string;
}

export interface Ticket {
	id: number | string;
	client: string;
	summary: string;
	priority?: string;
	overdue?: boolean;
	ageDays?: number;
	status?: string;
	agent?: string | null;
	dueIn?: string;
	onHold?: boolean;
	waitingOnClient?: boolean;
}

export interface SecurityIncident {
	id: number | string;
	client: string;
	summary: string;
	severity?: string;
	status?: string;
	platform?: string;
	sentAt?: string;
}

export interface TenantScore {
	tenant: string;
	value: number;
}

export interface TenantAccessGap {
	tenant: string;
	error?: string;
}

export interface Renewal {
	id: string;
	client: string;
	product: string;
	quantity: number;
	endDate: string;
	daysUntil: number;
}

export interface ZoneStats {
	label: string;
	value: string | number;
	tone?: Tone;
}

export interface ZoneState {
	loading: boolean;
	error?: string;
	stats: ZoneStats[];
	devices?: Device[];
	tickets?: Ticket[];
	incidents?: SecurityIncident[];
	renewals?: Renewal[];
	rollups?: NetworkClientRollup[];
	lowScoreRows?: TenantScore[];
	lowMfaRows?: TenantScore[];
	noAccessRows?: TenantAccessGap[];
	notes?: string[];
	updated?: string;
}

export interface NetworkClientRollup {
	client: string;
	online: number;
	offline: number;
	warning: number;
}

export interface NetworkSnapshot {
	devices: Device[];
	rollups: NetworkClientRollup[];
	online: number;
	offline: number;
	warning: number;
	updated?: string;
	notes: string[];
}

export interface TicketSnapshot {
	tickets: Ticket[];
	open: number;
	overdue: number;
	unassigned: number;
	waitingOnUs: number;
	waitingOnClient: number;
	onHold: number;
	inactiveClients: string[];
	updated?: string;
}

export interface SecuritySnapshot {
	secureScore: number | null;
	mfaPercent: number | null;
	lowScoreTenants: number;
	lowScoreRows: TenantScore[];
	lowMfaTenants: number;
	lowMfaRows: TenantScore[];
	noAccess: number;
	noAccessRows: TenantAccessGap[];
	incidents: SecurityIncident[];
	openIncidents: number;
	criticalIncidents: number;
	updated?: string;
	notes: string[];
}

export interface BusinessSnapshot {
	companies: number;
	licenses: number;
	renewals: Renewal[];
	updated?: string;
}
