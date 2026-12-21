<script lang="ts">
	import type { Tone, ZoneState } from '$lib/types';
	import type { DashboardTile } from '$lib/dashboard/types';
	import { noc } from '$lib/stores/noc.svelte';

	let { tiles }: { tiles: DashboardTile[] } = $props();

	function zoneFor(tile: DashboardTile): ZoneState {
		if (tile.zone === 'network') return noc.network;
		if (tile.zone === 'tickets') return noc.tickets;
		if (tile.zone === 'security') return noc.security;
		return noc.business;
	}

	function toneClass(tone: Tone | undefined): string {
		if (tone === 'ok') return 'text-emerald-400';
		if (tone === 'warn') return 'text-amber-400';
		if (tone === 'critical') return 'text-red-400';
		return 'text-foreground';
	}
</script>

<div class="grid grid-cols-2 gap-4 xl:grid-cols-4">
	{#each tiles as tile (tile.id)}
		{@const zone = zoneFor(tile)}
		{@const stat = zone.stats.find((item) => item.label === tile.stat)}
		<div class="bg-card rounded-xl border p-5">
			<div class="text-muted-foreground text-sm font-medium tracking-wide uppercase">
				{tile.title}
			</div>
			{#if zone.loading}
				<div class="text-muted-foreground mt-3 text-2xl">Loading…</div>
			{:else if zone.error}
				<div class="text-destructive mt-3 text-sm">{zone.error}</div>
			{:else}
				<div class="mt-3 text-5xl font-semibold {toneClass(stat?.tone)}">{stat?.value ?? '—'}</div>
			{/if}
		</div>
	{/each}
</div>
