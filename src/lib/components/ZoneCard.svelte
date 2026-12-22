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
	const listLimit = $derived(fitted ? fit.listLimit : 8);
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
				<span class="text-muted-foreground shrink-0" style:font-size="{fitted ? fit.labelPx : 12}px">Updated {updated}</span>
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
	<Card.Content class="flex min-h-0 flex-1 flex-col overflow-hidden px-3 {short ? 'gap-1.5' : 'gap-2'}">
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
						rows={clientIssueBars(zone.rollups, fitted ? fit.chartRows : 4)}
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
				{#if !dense && zone.devices}
					<DeviceList devices={zone.devices} limit={8} />
				{/if}
			{/if}

			{#if zone.tickets}
				{#if (!fitted || fit.showCharts) && !tight}
					<BarList
						title="Ticket pressure"
						rows={fitted ? ticketPressure(zone).slice(0, fit.chartRows) : ticketPressure(zone)}
						max={Number(zone.stats.find((stat) => stat.label === 'Open')?.value) || undefined}
						{wall}
						{fitted}
						rowPx={fit.rowPx}
						labelPx={fit.labelPx}
					/>
				{/if}
				{#if !fitted}
					<p class="text-muted-foreground text-xs">
						Pressure counts can overlap. The urgent list is the current Halo slice, not every open ticket.
					</p>
				{/if}
				<TicketList tickets={zone.tickets} limit={listLimit} {wall} {short} {fitted} rowPx={fit.rowPx} />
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
						<Gauge label="MFA" value={mfaPercent} tone={scoreTone(mfaPercent, 70)} {wall} {fitted} />
					</div>
				{/if}
				{#if short || (fitted && !fit.showCharts)}
					<p class="truncate" style:font-size="{fitted ? fit.rowPx : 16}px">
						Lowest score: {lowScore[0] ? `${lowScore[0].tenant} ${lowScore[0].value}%` : 'None'}
						· Lowest MFA: {lowMfa[0] ? `${lowMfa[0].tenant} ${lowMfa[0].value}%` : 'None'}
					</p>
				{:else}
					<div class="grid min-h-0 gap-3 {dense ? 'grid-cols-2' : 'md:grid-cols-2'}">
						<BarList
							title="Lowest Secure Score"
							rows={tenantScoreBars(lowScore, fitted ? fit.chartRows : 4)}
							max={100}
							suffix="%"
							{wall}
							{fitted}
							rowPx={fit.rowPx}
							labelPx={fit.labelPx}
						/>
						<BarList
							title="Lowest MFA"
							rows={tenantScoreBars(lowMfa, fitted ? fit.chartRows : 4)}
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
			{#if zone.incidents && !dense}
				<IncidentList incidents={zone.incidents} limit={8} />
			{/if}
			{#if zone.renewals}
				{#if (!fitted || fit.showCharts) && !tight}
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
					limit={listLimit}
					{wall}
					{short}
					{fitted}
					rowPx={fit.rowPx}
				/>
			{/if}
		{/if}
	</Card.Content>
</Card.Root>
