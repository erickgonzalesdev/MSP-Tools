<script lang="ts">
	import type { ScreenFit } from '$lib/dashboard/screenFit';
	import type { ZoneState } from '$lib/types';
	import type { DashboardTile } from '$lib/dashboard/types';
	import { noc } from '$lib/stores/noc.svelte';
	import NowPlaying from './NowPlaying.svelte';
	import ZoneCard from './ZoneCard.svelte';

	let {
		tiles,
		fit
	}: {
		tiles: DashboardTile[];
		fit: ScreenFit;
	} = $props();

	const zoneTiles = $derived(tiles.filter((tile) => tile.kind === 'zone' && tile.zone));
	const mediaTiles = $derived(tiles.filter((tile) => tile.kind === 'media'));

	function zoneFor(tile: DashboardTile): ZoneState {
		if (tile.zone === 'network') return noc.network;
		if (tile.zone === 'tickets') return noc.tickets;
		if (tile.zone === 'security') return noc.security;
		return noc.business;
	}
</script>

<div class={fit.fitted ? 'flex min-h-0 flex-1 flex-col gap-2' : 'flex flex-col gap-4'}>
	<div
		class={fit.fitted
			? fit.stack
				? 'grid min-h-0 flex-1 grid-cols-1 grid-rows-4 gap-2'
				: 'grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-2'
			: 'grid grid-cols-1 gap-4 lg:grid-cols-2'}
	>
		{#each zoneTiles as tile (tile.id)}
			<ZoneCard title={tile.title} zone={zoneFor(tile)} {fit} />
		{/each}
	</div>
	{#if !fit.fitted}
		{#each mediaTiles as tile (tile.id)}
			<NowPlaying compact />
		{/each}
	{/if}
</div>
