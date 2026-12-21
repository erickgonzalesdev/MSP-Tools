<script lang="ts">
	import type { Tone, ZoneState } from '$lib/types';
	import * as Card from '$lib/components/ui/card';
	import DeviceList from './DeviceList.svelte';
	import TicketList from './TicketList.svelte';
	import IncidentList from './IncidentList.svelte';
	import RenewalList from './RenewalList.svelte';

	let { title, zone }: { title: string; zone: ZoneState } = $props();

	function toneClass(tone: Tone | undefined): string {
		if (tone === 'ok') return 'text-emerald-400';
		if (tone === 'warn') return 'text-amber-400';
		if (tone === 'critical') return 'text-red-400';
		return 'text-foreground';
	}
</script>

<Card.Root class="overflow-hidden">
	<Card.Header>
		<Card.Title>{title}</Card.Title>
		{#if zone.loading}
			<Card.Description>Loading…</Card.Description>
		{:else if zone.error}
			<Card.Description class="text-destructive">{zone.error}</Card.Description>
		{:else if zone.notes?.length}
			<Card.Description>{zone.notes.join(' · ')}</Card.Description>
		{/if}
	</Card.Header>
	<Card.Content class="flex flex-col gap-4">
		{#if !zone.loading && !zone.error}
			<div class="grid grid-cols-2 gap-3">
				{#each zone.stats as stat (stat.label)}
					<div class="rounded-md border p-3">
						<div class="text-muted-foreground text-xs">{stat.label}</div>
						<div class="text-2xl font-semibold {toneClass(stat.tone)}">{stat.value}</div>
					</div>
				{/each}
			</div>
			{#if zone.devices}
				<DeviceList devices={zone.devices} />
			{/if}
			{#if zone.tickets}
				<TicketList tickets={zone.tickets} />
			{/if}
			{#if zone.incidents}
				<IncidentList incidents={zone.incidents} />
			{/if}
			{#if zone.renewals}
				<RenewalList renewals={zone.renewals} />
			{/if}
		{/if}
	</Card.Content>
</Card.Root>
