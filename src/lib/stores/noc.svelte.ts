// NOC dashboard state: poll Workers, parse payloads, and expose filtered zone views.

import { canonicalClient, inactiveClientSet, isInactiveClient } from '$lib/clients';
import {
	CriticalAlertTracker,
	playCriticalPing,
	type AlertIncident
} from '$lib/dashboard/criticalAlert';
import {
	boardTimeZone,
	parseClosedToday,
	parseReviews,
	withTimeZone,
	type ClosedTodayFeed,
	type GoogleReview
} from '$lib/dashboard/feeds';
import { browserTimeZone, shouldAutoPoll } from '$lib/dashboard/pollSchedule';
import { ReviewAlertTracker } from '$lib/dashboard/reviewAlert';
import { REVIEW_CELEBRATION_MS } from '$lib/dashboard/types';
import { ENDPOINTS, POLL_MS } from '$lib/endpoints';
import { dashboard } from '$lib/stores/dashboard.svelte';
import {
	mergeNetwork,
	parseCipp,
	parseHalo,
	parseHuntress,
	parseNetworkOrg,
	parseNinja,
	parsePax8
} from '$lib/parse';
import type {
	BusinessSnapshot,
	NetworkSnapshot,
	SecuritySnapshot,
	TicketSnapshot,
	ZoneState,
	ZoneStats
} from '$lib/types';

function emptyZone(): ZoneState {
	return { loading: true, stats: [] };
}

class NocStore {
	network = $state.raw<ZoneState>(emptyZone());
	tickets = $state.raw<ZoneState>(emptyZone());
	security = $state.raw<ZoneState>(emptyZone());
	business = $state.raw<ZoneState>(emptyZone());

	clientFilter = $state<string | null>(null);
	statusFilter = $state<string | null>(null);
	paused = $state(false);
	lastPoll = $state<string | null>(null);
	scheduleNow = $state(Date.now());
	criticalAlert = $state.raw<AlertIncident[] | null>(null);
	alertFlash = $state(false);
	recognition = $state.raw<ClosedTodayFeed | null>(null);
	recognitionError = $state<string | null>(null);
	reviews = $state.raw<GoogleReview[] | null>(null);
	reviewsError = $state<string | null>(null);
	reviewCelebration = $state.raw<GoogleReview[] | null>(null);
	reviewConfetti = $state(false);

	private networkSnap = $state.raw<NetworkSnapshot | null>(null);
	private ticketSnap = $state.raw<TicketSnapshot | null>(null);
	private securitySnap = $state.raw<SecuritySnapshot | null>(null);
	private businessSnap = $state.raw<BusinessSnapshot | null>(null);
	private inactive = $state.raw<Set<string>>(inactiveClientSet());
	private timer: ReturnType<typeof setInterval> | null = null;
	private alertTimer: ReturnType<typeof setTimeout> | null = null;
	private flashTimer: ReturnType<typeof setTimeout> | null = null;
	private alertTracker = new CriticalAlertTracker();
	private reviewTracker = new ReviewAlertTracker();
	private celebrationTimer: ReturnType<typeof setTimeout> | null = null;
	private pendingReviews: GoogleReview[] = [];

	clients = $derived.by(() => {
		const names: string[] = [];
		const seen: string[] = [];
		const add = (name: string) => {
			const canonical = canonicalClient(name);
			const key = canonical.toLowerCase();
			if (!seen.includes(key)) {
				seen.push(key);
				names.push(canonical);
			}
		};
		for (const row of this.networkSnap?.rollups ?? []) add(row.client);
		for (const ticket of this.ticketSnap?.tickets ?? []) add(ticket.client);
		for (const incident of this.securitySnap?.incidents ?? []) add(incident.client);
		for (const renewal of this.businessSnap?.renewals ?? []) add(renewal.client);
		return names
			.filter((name) => name !== 'Unknown' && !isInactiveClient(name, this.inactive))
			.sort((a, b) => a.localeCompare(b));
	});

	statuses = $derived.by(() => {
		const names: string[] = [];
		const add = (name: string) => {
			if (!names.includes(name)) names.push(name);
		};
		for (const device of this.networkSnap?.devices ?? []) add(device.status);
		for (const ticket of this.ticketSnap?.tickets ?? []) {
			if (ticket.status) add(ticket.status);
		}
		for (const incident of this.securitySnap?.incidents ?? []) {
			if (incident.severity) add(incident.severity);
		}
		if ((this.ticketSnap?.tickets ?? []).some((ticket) => ticket.overdue)) add('overdue');
		return names.sort((a, b) => a.localeCompare(b));
	});

	start() {
		this.scheduleNow = Date.now();
		void this.pollAll();
		if (this.timer) return;
		this.timer = setInterval(() => {
			this.scheduleNow = Date.now();
			if (shouldAutoPoll(this.paused, dashboard.doc.pollSchedule, new Date(this.scheduleNow))) {
				void this.pollAll();
			}
		}, POLL_MS);
	}

	stop() {
		if (this.timer) clearInterval(this.timer);
		this.timer = null;
		this.clearAlertTimers();
		this.alertTracker.reset();
		this.reviewTracker.reset();
		this.criticalAlert = null;
		this.alertFlash = false;
		this.clearCelebration();
		this.pendingReviews = [];
		this.reviewCelebration = null;
		this.reviewConfetti = false;
	}

	pause() {
		this.paused = true;
	}

	resume() {
		this.paused = false;
		this.scheduleNow = Date.now();
		if (shouldAutoPoll(false, dashboard.doc.pollSchedule, new Date(this.scheduleNow))) {
			void this.pollAll();
		}
	}

	armAlertAudio() {
		void playCriticalPing();
	}

	setClientFilter(client: string | null) {
		this.clientFilter = client;
		this.publish();
	}

	setStatusFilter(status: string | null) {
		this.statusFilter = status;
		this.publish();
	}

	async pollAll() {
		await Promise.all([
			this.pollNetwork(),
			this.pollTickets(),
			this.pollSecurity(),
			this.pollBusiness(),
			this.pollRecognition(),
			this.pollReviews()
		]);
		this.lastPoll = new Date().toISOString();
		this.publish();
		this.holdCelebrationForCriticalAlert();
	}

	private async fetchJson(url: string): Promise<unknown> {
		const res = await fetch(url);
		if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
		const text = await res.text();
		try {
			return JSON.parse(text) as unknown;
		} catch {
			throw new Error('Response was not JSON');
		}
	}

	private async pollNetwork() {
		const [ninja, meraki, peplink, unifi] = await Promise.all([
			this.fetchJson(ENDPOINTS.ninja).catch(() => null),
			this.fetchJson(ENDPOINTS.meraki).catch(() => null),
			this.fetchJson(ENDPOINTS.peplink).catch(() => null),
			this.fetchJson(ENDPOINTS.unifi).catch(() => null)
		]);

		if (!ninja && !meraki && !peplink && !unifi) {
			this.network = { loading: false, error: 'Network endpoints unavailable', stats: [] };
			this.networkSnap = null;
			return;
		}

		const notes: string[] = [];
		if (!ninja) notes.push('NinjaRMM unavailable');
		if (!meraki) notes.push('Meraki unavailable');
		if (!peplink) notes.push('Peplink unavailable');
		if (!unifi) notes.push('UniFi unavailable');

		const merged = mergeNetwork([
			ninja ? parseNinja(ninja) : null,
			meraki ? parseNetworkOrg(meraki, 'meraki') : null,
			peplink ? parseNetworkOrg(peplink, 'peplink') : null,
			unifi ? parseNetworkOrg(unifi, 'unifi') : null
		]);
		merged.notes = [...notes, ...merged.notes];
		this.networkSnap = merged;
	}

	private async pollTickets() {
		try {
			const halo = parseHalo(await this.fetchJson(ENDPOINTS.halo));
			this.inactive = inactiveClientSet(halo.inactiveClients);
			this.ticketSnap = halo;
		} catch (error) {
			this.ticketSnap = null;
			this.tickets = { loading: false, error: String(error), stats: [] };
		}
	}

	private async pollSecurity() {
		const [cipp, incidents, organizations] = await Promise.all([
			this.fetchJson(ENDPOINTS.cipp).catch(() => null),
			this.fetchJson(ENDPOINTS.huntressIncidents).catch(() => null),
			this.fetchJson(ENDPOINTS.huntressOrganizations).catch(() => null)
		]);

		if (!cipp && !incidents) {
			this.securitySnap = null;
			this.security = { loading: false, error: 'Security endpoints unavailable', stats: [] };
			return;
		}

		const cippPart = cipp
			? parseCipp(cipp)
			: {
					secureScore: null,
					mfaPercent: null,
					lowScoreTenants: 0,
					lowScoreRows: [],
					lowMfaTenants: 0,
					lowMfaRows: [],
					noAccess: 0,
					noAccessRows: [],
					notes: ['CIPP unavailable']
				};
		const huntressPart = incidents
			? parseHuntress(incidents, organizations)
			: { incidents: [], openIncidents: 0, criticalIncidents: 0 };

		this.securitySnap = {
			...cippPart,
			...huntressPart,
			notes: [...cippPart.notes, ...(incidents ? [] : ['Huntress unavailable'])]
		};

		if (incidents) this.raiseCriticalAlert(this.alertTracker.observe(huntressPart.incidents));
	}

	private raiseCriticalAlert(fresh: AlertIncident[]) {
		if (fresh.length === 0) return;
		this.criticalAlert = fresh;
		this.alertFlash = true;
		this.clearAlertTimers();
		this.flashTimer = setTimeout(() => {
			this.alertFlash = false;
		}, 2000);
		this.alertTimer = setTimeout(() => {
			this.criticalAlert = null;
			this.flushPendingReviews();
		}, 8000);
		if (!dashboard.doc.alertMuted) void playCriticalPing();
	}

	private clearAlertTimers() {
		if (this.alertTimer) clearTimeout(this.alertTimer);
		if (this.flashTimer) clearTimeout(this.flashTimer);
		this.alertTimer = null;
		this.flashTimer = null;
	}

	private async pollRecognition() {
		const url = dashboard.doc.feeds.closedToday.trim();
		if (!url) {
			this.recognition = null;
			this.recognitionError = null;
			return;
		}
		try {
			const timeZone = boardTimeZone(dashboard.doc.pollSchedule?.timeZone, browserTimeZone());
			const parsed = parseClosedToday(await this.fetchJson(withTimeZone(url, timeZone)));
			if (!parsed) throw new Error('Closed-today feed was not valid');
			this.recognition = parsed;
			this.recognitionError = null;
		} catch (error) {
			this.recognitionError =
				error instanceof Error ? error.message : 'Closed-today feed unavailable';
		}
	}

	private async pollReviews() {
		const url = dashboard.doc.feeds.reviews.trim();
		if (!url) {
			this.reviews = null;
			this.reviewsError = null;
			return;
		}
		try {
			const parsed = parseReviews(await this.fetchJson(url));
			if (!parsed) throw new Error('Reviews feed was not valid');
			this.reviews = parsed;
			this.reviewsError = null;
			this.queueReviewCelebration(this.reviewTracker.observe(parsed));
		} catch (error) {
			this.reviewsError = error instanceof Error ? error.message : 'Reviews feed unavailable';
		}
	}

	private holdCelebrationForCriticalAlert() {
		if (!this.criticalAlert || !this.reviewCelebration) return;
		this.pendingReviews = [...this.reviewCelebration, ...this.pendingReviews];
		this.reviewCelebration = null;
		this.reviewConfetti = false;
		this.clearCelebration();
	}

	private queueReviewCelebration(fresh: GoogleReview[]) {
		if (fresh.length === 0) return;
		if (this.criticalAlert) {
			this.pendingReviews = [...this.pendingReviews, ...fresh];
			return;
		}
		this.startReviewCelebration(fresh);
	}

	private flushPendingReviews() {
		if (this.criticalAlert || this.pendingReviews.length === 0) return;
		const pending = this.pendingReviews;
		this.pendingReviews = [];
		this.startReviewCelebration(pending);
	}

	private startReviewCelebration(reviews: GoogleReview[]) {
		this.reviewCelebration = reviews;
		this.reviewConfetti = true;
		if (this.celebrationTimer) clearTimeout(this.celebrationTimer);
		this.celebrationTimer = setTimeout(() => {
			this.reviewCelebration = null;
			this.reviewConfetti = false;
			this.celebrationTimer = null;
		}, REVIEW_CELEBRATION_MS);
	}

	private clearCelebration() {
		if (this.celebrationTimer) clearTimeout(this.celebrationTimer);
		this.celebrationTimer = null;
	}

	private async pollBusiness() {
		try {
			const [companies, subscriptions] = await Promise.all([
				this.fetchJson(ENDPOINTS.pax8Companies),
				this.fetchJson(ENDPOINTS.pax8Subscriptions)
			]);
			this.businessSnap = {
				...parsePax8(companies, subscriptions),
				updated: new Date().toISOString()
			};
		} catch (error) {
			this.businessSnap = null;
			this.business = { loading: false, error: String(error), stats: [] };
		}
	}

	private publish() {
		if (this.networkSnap) this.network = this.networkView(this.networkSnap);
		if (this.ticketSnap) this.tickets = this.ticketView(this.ticketSnap);
		if (this.securitySnap) this.security = this.securityView(this.securitySnap);
		if (this.businessSnap) this.business = this.businessView(this.businessSnap);
	}

	private matchesClient(client: string): boolean {
		if (isInactiveClient(client, this.inactive)) return false;
		if (!this.clientFilter) return true;
		return canonicalClient(client) === canonicalClient(this.clientFilter);
	}

	private matchesDeviceStatus(status: string): boolean {
		if (!this.statusFilter) return true;
		if (!['online', 'offline', 'warning', 'unknown'].includes(this.statusFilter)) return true;
		return status === this.statusFilter;
	}

	private matchesTicketStatus(ticket: { status?: string; overdue?: boolean }): boolean {
		if (!this.statusFilter) return true;
		const ticketStatuses = (this.ticketSnap?.tickets ?? []).flatMap((row) =>
			row.status ? [row.status] : []
		);
		if (this.statusFilter === 'overdue') return Boolean(ticket.overdue);
		if (!ticketStatuses.includes(this.statusFilter)) return true;
		return ticket.status === this.statusFilter;
	}

	private matchesIncidentStatus(incident: { severity?: string; status?: string }): boolean {
		if (!this.statusFilter) return true;
		const incidentStatuses = (this.securitySnap?.incidents ?? []).flatMap((row) =>
			[row.severity, row.status].filter((value): value is string => Boolean(value))
		);
		if (!incidentStatuses.includes(this.statusFilter)) return true;
		return incident.severity === this.statusFilter || incident.status === this.statusFilter;
	}

	private networkView(snapshot: NetworkSnapshot): ZoneState {
		const devices = snapshot.devices.filter((device) => {
			if (!this.matchesClient(device.client)) return false;
			return this.matchesDeviceStatus(device.status);
		});
		const rollups = snapshot.rollups.filter((row) => this.matchesClient(row.client));
		const deviceStatusActive =
			this.statusFilter !== null &&
			['online', 'offline', 'warning', 'unknown'].includes(this.statusFilter);
		const online = rollups.reduce((sum, row) => sum + row.online, 0);
		const offline = rollups.reduce((sum, row) => sum + row.offline, 0);
		const warning = rollups.reduce((sum, row) => sum + row.warning, 0);
		const monitored = online + offline + warning;
		const stats: ZoneStats[] = [
			{
				label: 'Online',
				value: deviceStatusActive && this.statusFilter !== 'online' ? 0 : online,
				tone: 'ok'
			},
			{
				label: 'Offline',
				value: deviceStatusActive && this.statusFilter !== 'offline' ? 0 : offline,
				tone:
					(!deviceStatusActive || this.statusFilter === 'offline') && offline > 0
						? 'critical'
						: 'ok'
			},
			{
				label: 'Warning',
				value: deviceStatusActive && this.statusFilter !== 'warning' ? 0 : warning,
				tone:
					(!deviceStatusActive || this.statusFilter === 'warning') && warning > 0 ? 'warn' : 'ok'
			},
			{ label: 'Monitored', value: monitored }
		];
		return {
			loading: false,
			stats,
			devices,
			rollups,
			notes: snapshot.notes,
			updated: snapshot.updated
		};
	}

	private ticketView(snapshot: TicketSnapshot): ZoneState {
		const tickets = snapshot.tickets.filter((ticket) => {
			if (!this.matchesClient(ticket.client)) return false;
			return this.matchesTicketStatus(ticket);
		});
		const ticketStatusActive =
			this.statusFilter === 'overdue' ||
			(this.statusFilter !== null &&
				snapshot.tickets.some((ticket) => ticket.status === this.statusFilter));
		const filtered = Boolean(this.clientFilter || ticketStatusActive);
		const unassigned = tickets.filter((ticket) => !ticket.agent).length;
		const waitingOnUs = tickets.filter((ticket) => !ticket.waitingOnClient).length;
		const waitingOnClient = tickets.filter((ticket) => ticket.waitingOnClient).length;
		const onHold = tickets.filter((ticket) => ticket.onHold).length;
		return {
			loading: false,
			stats: [
				{ label: 'Open', value: filtered ? tickets.length : snapshot.open },
				{
					label: 'Overdue',
					value: filtered ? tickets.filter((ticket) => ticket.overdue).length : snapshot.overdue,
					tone: (filtered ? tickets.some((ticket) => ticket.overdue) : snapshot.overdue > 0)
						? 'critical'
						: 'ok'
				},
				{
					label: 'Unassigned',
					value: filtered ? unassigned : snapshot.unassigned,
					tone: (filtered ? unassigned : snapshot.unassigned) > 0 ? 'warn' : 'ok'
				},
				{ label: 'Waiting on us', value: filtered ? waitingOnUs : snapshot.waitingOnUs },
				{
					label: 'Waiting on client',
					value: filtered ? waitingOnClient : snapshot.waitingOnClient
				},
				{
					label: 'On hold',
					value: filtered ? onHold : snapshot.onHold,
					tone: (filtered ? onHold : snapshot.onHold) > 0 ? 'warn' : 'ok'
				}
			],
			tickets,
			notes: ['Recent tickets are the current urgent slice, not every open ticket.'],
			updated: snapshot.updated
		};
	}

	private securityView(snapshot: SecuritySnapshot): ZoneState {
		const incidents = snapshot.incidents.filter((incident) => {
			if (!this.matchesClient(incident.client)) return false;
			return this.matchesIncidentStatus(incident);
		});
		const lowScoreRows = snapshot.lowScoreRows.filter((row) => this.matchesClient(row.tenant));
		const lowMfaRows = snapshot.lowMfaRows.filter((row) => this.matchesClient(row.tenant));
		const noAccessRows = snapshot.noAccessRows.filter((row) => this.matchesClient(row.tenant));
		const score = snapshot.secureScore;
		return {
			loading: false,
			stats: [
				{
					label: 'Secure Score',
					value: score ?? '—',
					tone: score === null ? 'neutral' : score < 50 ? 'critical' : score < 70 ? 'warn' : 'ok'
				},
				{
					label: 'MFA',
					value: snapshot.mfaPercent === null ? '—' : `${snapshot.mfaPercent}%`,
					tone: snapshot.mfaPercent === null ? 'neutral' : snapshot.mfaPercent < 70 ? 'warn' : 'ok'
				},
				{
					label: 'Low score',
					value: lowScoreRows.length,
					tone: lowScoreRows.length > 0 ? 'warn' : 'ok'
				},
				{
					label: 'Low MFA',
					value: lowMfaRows.length,
					tone: lowMfaRows.length > 0 ? 'warn' : 'ok'
				},
				{
					label: 'No CIPP access',
					value: noAccessRows.length,
					tone: noAccessRows.length > 0 ? 'warn' : 'ok'
				},
				{
					label: 'Open incidents',
					value: incidents.length,
					tone: incidents.length > 0 ? 'warn' : 'ok'
				},
				{
					label: 'Critical / high',
					value: incidents.filter((incident) =>
						['critical', 'high'].includes(incident.severity?.toLowerCase() ?? '')
					).length,
					tone: incidents.some((incident) =>
						['critical', 'high'].includes(incident.severity?.toLowerCase() ?? '')
					)
						? 'critical'
						: 'ok'
				}
			],
			incidents,
			lowScoreRows,
			lowMfaRows,
			noAccessRows,
			notes: snapshot.notes,
			updated: snapshot.updated
		};
	}

	private businessView(snapshot: BusinessSnapshot): ZoneState {
		const renewals = snapshot.renewals.filter((renewal) => this.matchesClient(renewal.client));
		const renewalsSoon = renewals.filter((renewal) => renewal.daysUntil <= 14).length;
		return {
			loading: false,
			stats: [
				{ label: 'Companies', value: snapshot.companies },
				{ label: 'Licenses', value: snapshot.licenses },
				{
					label: 'Renewals ≤45d',
					value: renewals.length,
					tone: renewalsSoon > 0 ? 'warn' : 'ok'
				},
				{
					label: 'Renewals ≤14d',
					value: renewalsSoon,
					tone: renewalsSoon > 0 ? 'critical' : 'ok'
				}
			],
			renewals,
			updated: snapshot.updated
		};
	}
}

export const noc = new NocStore();
