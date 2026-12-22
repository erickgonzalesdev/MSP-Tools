<script lang="ts">
	import { affectedClients, sortTenantScores } from '$lib/lists';
	import type { ZoneState } from '$lib/types';
	import {
		clientIssueBars,
		formatUpdated,
		networkMix,
		renewalUrgency,
		scoreTone,
		tenantScoreBars,
		ticketPressure
	} from '$lib/visuals';
	import type { ScreenFit } from '$lib/dashboard/screenFit';
	import * as Card from '$lib/components/ui/card';
	import BarList from './BarList.svelte';
	import ContextList from './ContextList.svelte';
	import DeviceList from './DeviceList.svelte';
	import DonutChart from './DonutChart.svelte';
	import Gauge from './Gauge.svelte';
	import IncidentList from './IncidentList.svelte';
	import KpiTile from './KpiTile.svelte';
	import RenewalList from './RenewalList.svelte';
	import TicketList from './TicketList.svelte';

	let {
		title,
		zone,
		fit
	}: {
		title: string;
		zone: ZoneState;
		fit: ScreenFit;
	} = $props();

	const fitted = $derived(fit.fitted);
	const dense = $derived(fitted);
	const wall = $derived(fitted && fit.height >= 900);
	const short = $derived(fitted && fit.shortRows);
	const tight = $derived(fitted && fit.compactCharts);
	let measuredRoom = $state(0);
	const room = $derived(fitted ? (measuredRoom > 40 ? measuredRoom : fit.bodyPx) : fit.bodyPx);
	const barH = $derived(Math.round(fit.rowPx * 1.5) + 2);
	const barGap = $derived(fit.height >= 900 ? 2 : 4);
	const barPitch = $derived(barH + barGap);
	const lineH = $derived(fit.rowPx + 16);
	const linePitch = $derived(lineH + 4);
	const stackH = $derived(fit.rowPx * 3 + 8);
	const clientLimit = $derived(
		fitted ? Math.min(24, Math.max(2, Math.floor((room - 18) / barPitch))) : 4
	);
	const clientBarCount = $derived(
		fitted
			? Math.min(clientLimit, Math.max(clientIssueBars(zone.rollups ?? [], clientLimit).length, 1))
			: 4
	);
	const networkChartBlock = $derived(Math.max(92, 18 + clientBarCount * barPitch));
	const deviceLimit = $derived(
		fitted ? Math.max(0, Math.min(8, Math.floor((room - networkChartBlock - 26) / stackH))) : 8
	);
	const pressureCount = $derived(
		fitted && fit.showCharts ? Math.min(5, Math.max(3, Math.floor((room * 0.48) / barH))) : 5
	);
	const listLimit = $derived.by(() => {
		if (!fitted) return 8;
		const pressureBlock = fit.showCharts ? 18 + pressureCount * barPitch : 0;
		return Math.min(20, Math.max(1, Math.floor((room - pressureBlock - 24) / linePitch)));
	});
	const tenantRows = $derived.by(() => {
		if (!fitted) return 4;
		const incidentReserve = room >= 250 ? 18 + stackH : 0;
		return Math.min(12, Math.max(1, Math.floor((room - 76 - 18 - incidentReserve) / barPitch)));
	});
	const incidentLimit = $derived.by(() => {
		if (!fitted) return 8;
		const leftover = room - 72 - 18 - tenantRows * barPitch - 16;
		if (leftover < stackH) return 0;
		return Math.min(4, Math.max(1, Math.floor((leftover - 16) / stackH)));
	});
	const renewalLimit = $derived.by(() => {
		if (!fitted) return 8;
		const urgencyBlock = fit.showCharts ? 18 + 2 * barPitch : 0;
		return Math.min(20, Math.max(1, Math.floor((room - urgencyBlock - 38) / linePitch)));
	});

	function measureRoom(node: HTMLElement) {
		const update = () => {
			measuredRoom = node.clientHeight;
		};
		const observer = new ResizeObserver(update);
		observer.observe(node);
		update();
		return () => observer.disconnect();
	}
	const affected = $derived(affectedClients(zone.rollups ?? []));
	const lowScore = $derived(sortTenantScores(zone.lowScoreRows ?? []));
	const lowMfa = $derived(sortTenantScores(zone.lowMfaRows ?? []));
	const updated = $derived(formatUpdated(zone.updated));
	const secureScore = $derived.by(() => {
		const value = zone.stats.find((stat) => stat.label === 'Secure Score')?.value;
		return typeof value === 'number' ? value : null;
	});
	const mfaPercent = $derived.by(() => {
		const raw = zone.stats.find((stat) => stat.label === 'MFA')?.value;
		if (typeof raw === 'number') return raw;
		if (typeof raw === 'string' && raw.endsWith('%')) return Number(raw.slice(0, -1));
		return null;
	});
</script>

<Card.Root class="flex h-full min-h-0 flex-col gap-2 overflow-hidden py-2" data-zone={title}>
	<Card.Header class="px-3">
		<div class="flex items-baseline justify-between gap-3">
			<Card.Title style="font-size: {fitted ? fit.titlePx : 18}px">{title}</Card.Title>
			{#if updated}
				<span class="text-muted-foreground shrink-0" style:font-size="{fitted ? fit.labelPx : 12}px"
					>Updated {updated}</span
				>
			{/if}
		</div>
		{#if zone.loading}
			<Card.Description>Loading…</Card.Description>
		{:else if zone.error}
			<Card.Description class="text-destructive">{zone.error}</Card.Description>
		{:else if zone.notes?.length && !fitted}
			<Card.Description>{zone.notes.join(' · ')}</Card.Description>
		{/if}
	</Card.Header>
	<Card.Content
		class="flex min-h-0 flex-1 flex-col overflow-hidden px-3 {short ? 'gap-1.5' : 'gap-2'}"
	>
		{#if !zone.loading && !zone.error}
			<div
				class="grid gap-1.5 {zone.tickets && fitted
					? 'grid-cols-3 xl:grid-cols-6'
					: 'grid-cols-2 xl:grid-cols-4'}"
			>
				{#each zone.stats as stat (stat.label)}
					<KpiTile
						label={stat.label}
						value={stat.value}
						tone={stat.tone}
						{wall}
						{short}
						{fitted}
						kpiPx={fit.kpiPx}
						labelPx={fit.labelPx}
					/>
				{/each}
			</div>

			<div
				class="flex min-h-0 flex-1 flex-col overflow-hidden {short ? 'gap-1.5' : 'gap-2'}"
				{@attach fitted ? measureRoom : undefined}
			>
				{#if zone.rollups && fitted && !fit.showCharts}
					<p class="truncate" style:font-size="{fit.rowPx}px">
						{affected[0]
							? `${affected[0].client} · ${affected[0].offline} offline · ${affected[0].warning} warning`
							: 'No clients currently have offline or warning devices.'}
					</p>
				{:else if zone.rollups}
					<div class="grid min-h-0 gap-3 {dense ? 'grid-cols-2' : 'md:grid-cols-2'}">
						<DonutChart
							title="Device health"
							slices={networkMix(zone)}
							{wall}
							{tight}
							{fitted}
							rowPx={fit.rowPx}
						/>
						<BarList
							title="Clients with device issues"
							rows={clientIssueBars(zone.rollups, fitted ? clientLimit : 4)}
							{wall}
							{fitted}
							rowPx={fit.rowPx}
							labelPx={fit.labelPx}
						/>
					</div>
					{#if !dense}
						<ContextList
							title="Clients with offline or warning devices"
							empty="No clients currently have offline or warning devices."
							limit={6}
							rows={affected.map((row) => ({
								id: row.client,
								primary: row.client,
								secondary: `${row.offline} offline · ${row.warning} warning · ${row.online} online`,
								meta: row.offline > 0 ? `${row.offline} offline` : `${row.warning} warning`,
								tone: row.offline > 0 ? 'text-red-400' : 'text-amber-400'
							}))}
						/>
					{/if}
					{#if zone.devices && (!fitted || deviceLimit >= 1)}
						<DeviceList
							devices={zone.devices}
							limit={fitted ? deviceLimit : 8}
							{fitted}
							rowPx={fit.rowPx}
							hideMore={fitted}
						/>
					{/if}
				{/if}

				{#if zone.tickets}
					{#if !fitted || fit.showCharts}
						<BarList
							title="Ticket pressure"
							rows={fitted
								? ticketPressure(zone).slice(0, Math.max(pressureCount, fit.showCharts ? 3 : 0))
								: ticketPressure(zone)}
							max={Number(zone.stats.find((stat) => stat.label === 'Open')?.value) || undefined}
							{wall}
							{fitted}
							rowPx={fit.rowPx}
							labelPx={fit.labelPx}
						/>
					{/if}
					{#if !fitted}
						<p class="text-muted-foreground text-xs">
							Pressure counts can overlap. The urgent list is the current Halo slice, not every open
							ticket.
						</p>
					{/if}
					<TicketList
						tickets={zone.tickets}
						limit={listLimit}
						{wall}
						{short}
						{fitted}
						rowPx={fit.rowPx}
						hideMore={fitted}
					/>
				{/if}

				{#if zone.lowScoreRows}
					{#if !fitted || fit.showCharts}
						<div class="flex flex-wrap items-end gap-4">
							<Gauge
								label="Secure Score"
								value={secureScore}
								tone={scoreTone(secureScore, 70, 50)}
								{wall}
								{fitted}
							/>
							<Gauge
								label="MFA"
								value={mfaPercent}
								tone={scoreTone(mfaPercent, 70)}
								{wall}
								{fitted}
							/>
						</div>
					{/if}
					{#if short || (fitted && !fit.showDetails)}
						<p class="truncate" style:font-size="{fitted ? fit.rowPx : 16}px">
							Lowest score: {lowScore[0] ? `${lowScore[0].tenant} ${lowScore[0].value}%` : 'None'}
							· Lowest MFA: {lowMfa[0] ? `${lowMfa[0].tenant} ${lowMfa[0].value}%` : 'None'}
						</p>
					{:else}
						<div class="grid min-h-0 gap-3 {dense ? 'grid-cols-2' : 'md:grid-cols-2'}">
							<BarList
								title="Lowest Secure Score"
								rows={tenantScoreBars(lowScore, fitted ? tenantRows : 4)}
								max={100}
								suffix="%"
								{wall}
								{fitted}
								rowPx={fit.rowPx}
								labelPx={fit.labelPx}
							/>
							<BarList
								title="Lowest MFA"
								rows={tenantScoreBars(lowMfa, fitted ? tenantRows : 4)}
								max={100}
								suffix="%"
								{wall}
								{fitted}
								rowPx={fit.rowPx}
								labelPx={fit.labelPx}
							/>
						</div>
					{/if}
					{#if !dense}
						<ContextList
							title="Lowest Secure Score tenants"
							empty="No low-score tenants."
							limit={4}
							rows={lowScore.map((row) => ({
								id: `score-${row.tenant}`,
								primary: row.tenant,
								meta: `${row.value}%`,
								tone: row.value < 50 ? 'text-red-400' : 'text-amber-400'
							}))}
						/>
						<ContextList
							title="Lowest MFA tenants"
							empty="No low-MFA tenants."
							limit={4}
							rows={lowMfa.map((row) => ({
								id: `mfa-${row.tenant}`,
								primary: row.tenant,
								meta: `${row.value}%`,
								tone: row.value < 70 ? 'text-amber-400' : 'text-muted-foreground'
							}))}
						/>
					{/if}
				{/if}
				{#if zone.noAccessRows && !dense}
					<ContextList
						title="Tenants without CIPP access"
						empty="Every listed tenant is reachable."
						limit={4}
						rows={zone.noAccessRows.map((row) => ({
							id: `access-${row.tenant}`,
							primary: row.tenant,
							secondary: row.error,
							meta: 'No access',
							tone: 'text-amber-400'
						}))}
					/>
				{/if}
				{#if zone.incidents && (!fitted || incidentLimit > 0)}
					<IncidentList
						incidents={zone.incidents}
						limit={fitted ? incidentLimit : 8}
						wall={fitted}
						{fitted}
						rowPx={fit.rowPx}
						hideMore={fitted}
					/>
				{/if}
				{#if zone.renewals}
					{#if !fitted || fit.showCharts}
						<BarList
							title="Renewal urgency"
							rows={renewalUrgency(zone.renewals)}
							{wall}
							{fitted}
							rowPx={fit.rowPx}
							labelPx={fit.labelPx}
						/>
					{/if}
					<RenewalList
						renewals={zone.renewals}
						limit={renewalLimit}
						{wall}
						{short}
						{fitted}
						rowPx={fit.rowPx}
						hideMore={fitted}
					/>
				{/if}
			</div>
		{/if}
	</Card.Content>
</Card.Root>
