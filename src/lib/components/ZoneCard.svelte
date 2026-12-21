<script lang="ts">
	import { affectedClients, sortTenantScores } from '$lib/lists';
	import type { Tone, ZoneState } from '$lib/types';
	import * as Card from '$lib/components/ui/card';
	import ContextList from './ContextList.svelte';
	import DeviceList from './DeviceList.svelte';
	import TicketList from './TicketList.svelte';
	import IncidentList from './IncidentList.svelte';
	import RenewalList from './RenewalList.svelte';

	let {
		title,
		zone,
		compact = false
	}: { title: string; zone: ZoneState; compact?: boolean } = $props();

	const affected = $derived(affectedClients(zone.rollups ?? []));
	const lowScore = $derived(sortTenantScores(zone.lowScoreRows ?? []));
	const lowMfa = $derived(sortTenantScores(zone.lowMfaRows ?? []));

	function toneClass(tone: Tone | undefined): string {
		if (tone === 'ok') return 'text-emerald-400';
		if (tone === 'warn') return 'text-amber-400';
		if (tone === 'critical') return 'text-red-400';
		return 'text-foreground';
	}
</script>

<Card.Root class="flex h-full min-h-0 flex-col gap-3 overflow-hidden py-3">
	<Card.Header class="px-4">
		<Card.Title>{title}</Card.Title>
		{#if zone.loading}
			<Card.Description>Loading…</Card.Description>
		{:else if zone.error}
			<Card.Description class="text-destructive">{zone.error}</Card.Description>
		{:else if zone.notes?.length}
			<Card.Description>{zone.notes.join(' · ')}</Card.Description>
		{/if}
	</Card.Header>
	<Card.Content class="flex min-h-0 flex-1 flex-col gap-3 px-4">
		{#if !zone.loading && !zone.error}
			<div class="grid grid-cols-2 gap-2 xl:grid-cols-4">
				{#each zone.stats as stat (stat.label)}
					<div class="border px-2 py-1.5">
						<div class="text-muted-foreground text-xs">{stat.label}</div>
						<div class="text-xl font-semibold {toneClass(stat.tone)}">{stat.value}</div>
					</div>
				{/each}
			</div>
			{#if zone.rollups}
				<ContextList
					title="Clients with offline or warning devices"
					empty="No clients currently have offline or warning devices."
					limit={compact ? 4 : 6}
					rows={affected.map((row) => ({
						id: row.client,
						primary: row.client,
						secondary: `${row.offline} offline · ${row.warning} warning · ${row.online} online`,
						meta: row.offline > 0 ? `${row.offline} offline` : `${row.warning} warning`,
						tone: row.offline > 0 ? 'text-red-400' : 'text-amber-400'
					}))}
				/>
			{/if}
			{#if zone.devices}
				<DeviceList devices={zone.devices} limit={compact ? 5 : 8} />
			{/if}
			{#if zone.tickets}
				<TicketList tickets={zone.tickets} limit={compact ? 6 : 8} />
			{/if}
			{#if zone.lowScoreRows}
				<ContextList
					title="Lowest Secure Score tenants"
					empty="No low-score tenants."
					limit={compact ? 3 : 4}
					rows={lowScore.map((row) => ({
						id: `score-${row.tenant}`,
						primary: row.tenant,
						meta: `${row.value}%`,
						tone: row.value < 50 ? 'text-red-400' : 'text-amber-400'
					}))}
				/>
			{/if}
			{#if zone.lowMfaRows}
				<ContextList
					title="Lowest MFA tenants"
					empty="No low-MFA tenants."
					limit={compact ? 3 : 4}
					rows={lowMfa.map((row) => ({
						id: `mfa-${row.tenant}`,
						primary: row.tenant,
						meta: `${row.value}%`,
						tone: row.value < 70 ? 'text-amber-400' : 'text-muted-foreground'
					}))}
				/>
			{/if}
			{#if zone.noAccessRows}
				<ContextList
					title="Tenants without CIPP access"
					empty="Every listed tenant is reachable."
					limit={compact ? 2 : 4}
					rows={zone.noAccessRows.map((row) => ({
						id: `access-${row.tenant}`,
						primary: row.tenant,
						secondary: row.error,
						meta: 'No access',
						tone: 'text-amber-400'
					}))}
				/>
			{/if}
			{#if zone.incidents}
				<IncidentList incidents={zone.incidents} limit={compact ? 4 : 8} />
			{/if}
			{#if zone.renewals}
				<RenewalList renewals={zone.renewals} limit={compact ? 6 : 8} />
			{/if}
		{/if}
	</Card.Content>
</Card.Root>
