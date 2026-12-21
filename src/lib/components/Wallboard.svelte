<script lang="ts">
	import type { Tone, ZoneState } from '$lib/types';
	import type { DashboardTile } from '$lib/dashboard/types';
	import { noc } from '$lib/stores/noc.svelte';
	import NowPlaying from './NowPlaying.svelte';

	let { tiles }: { tiles: DashboardTile[] } = $props();

	type WallboardBlock =
		| { kind: 'media'; id: string }
		| { kind: 'kpis'; id: string; tiles: DashboardTile[] };

	const blocks = $derived.by(() => {
		const next: WallboardBlock[] = [];
		for (const tile of tiles) {
			if (tile.kind === 'media') {
				next.push({ kind: 'media', id: tile.id });
				continue;
			}
			if (tile.kind !== 'kpi') continue;
			const last = next[next.length - 1];
			if (last?.kind === 'kpis') {
				next[next.length - 1] = { ...last, tiles: [...last.tiles, tile] };
			} else {
				next.push({ kind: 'kpis', id: tile.id, tiles: [tile] });
			}
		}
		return next;
	});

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

<div class="flex flex-col gap-4">
	{#each blocks as block (block.id)}
		{#if block.kind === 'media'}
			<NowPlaying />
		{:else}
			<div class="grid grid-cols-2 gap-4 xl:grid-cols-4">
				{#each block.tiles as tile (tile.id)}
					{@const zone = zoneFor(tile)}
					{@const stat = zone.stats.find((item) => item.label === tile.stat)}
					<div class="bg-card border p-5">
						<div class="text-muted-foreground text-sm font-medium tracking-wide uppercase">
							{tile.title}
						</div>
						{#if zone.loading}
							<div class="text-muted-foreground mt-3 text-2xl">Loading…</div>
						{:else if zone.error}
							<div class="text-destructive mt-3 text-sm">{zone.error}</div>
						{:else}
							<div class="mt-3 text-5xl font-semibold {toneClass(stat?.tone)}">
								{stat?.value ?? '—'}
							</div>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	{/each}
</div>
