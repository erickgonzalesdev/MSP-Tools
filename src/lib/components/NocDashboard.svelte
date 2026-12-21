<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import { dashboard } from '$lib/stores/dashboard.svelte';
	import { noc } from '$lib/stores/noc.svelte';
	import type { ZoneId } from '$lib/dashboard/types';
	import BrandingPanel from './BrandingPanel.svelte';
	import FilterBar from './FilterBar.svelte';
	import NowPlaying from './NowPlaying.svelte';
	import Wallboard from './Wallboard.svelte';
	import ZoneCard from './ZoneCard.svelte';

	let kiosk = $state(false);

	onMount(() => {
		dashboard.load();
		noc.start();
	});
	onDestroy(() => noc.stop());

	function zoneState(zone: ZoneId) {
		if (zone === 'network') return noc.network;
		if (zone === 'tickets') return noc.tickets;
		if (zone === 'security') return noc.security;
		return noc.business;
	}

	async function toggleKiosk() {
		kiosk = !kiosk;
		if (kiosk) {
			dashboard.setEditing(false);
			dashboard.brandingOpen = false;
			await document.documentElement.requestFullscreen?.().catch(() => undefined);
		} else if (document.fullscreenElement) {
			await document.exitFullscreen?.().catch(() => undefined);
		}
	}
</script>

<svelte:window onhashchange={() => dashboard.syncHash()} />

<div class="flex min-h-screen flex-col gap-4 p-4 {kiosk ? 'bg-background' : ''}">
	<header class="flex flex-wrap items-center justify-between gap-3">
		<div class="flex items-center gap-3">
			{#if dashboard.doc.branding.logoDataUrl}
				<img
					src={dashboard.doc.branding.logoDataUrl}
					alt="Dashboard logo"
					class="h-10 w-10 object-contain"
				/>
			{/if}
			<div>
				<h1 class="text-2xl font-semibold tracking-tight">Altec Network Operations Center</h1>
				<p class="text-muted-foreground text-sm">
					{dashboard.page.title}
					· {noc.paused ? 'Polling paused' : 'Polling every 60s'}
					{#if noc.lastPoll}
						· updated {new Date(noc.lastPoll).toLocaleTimeString()}
					{/if}
				</p>
			</div>
		</div>
		<div class="flex flex-wrap gap-2">
			{#if !kiosk}
				<Button
					size="sm"
					variant={dashboard.pageId === 'classic' ? 'default' : 'outline'}
					onclick={() => dashboard.openPage('classic')}>Classic</Button
				>
				<Button
					size="sm"
					variant={dashboard.pageId === 'wallboard' ? 'default' : 'outline'}
					onclick={() => dashboard.openPage('wallboard')}>Wallboard</Button
				>
				<Button
					size="sm"
					variant={dashboard.editing ? 'default' : 'outline'}
					onclick={() => dashboard.setEditing(!dashboard.editing)}
					>{dashboard.editing ? 'Done' : 'Edit'}</Button
				>
				<Button
					size="sm"
					variant={dashboard.brandingOpen ? 'default' : 'outline'}
					onclick={() => (dashboard.brandingOpen = !dashboard.brandingOpen)}>Branding</Button
				>
			{/if}
			<Button size="sm" variant="outline" onclick={() => (noc.paused ? noc.resume() : noc.pause())}>
				{noc.paused ? 'Resume' : 'Pause'}
			</Button>
			<Button size="sm" variant="outline" onclick={() => void noc.pollAll()}>Refresh</Button>
			<Button size="sm" variant={kiosk ? 'default' : 'outline'} onclick={() => void toggleKiosk()}>
				{kiosk ? 'Exit kiosk' : 'Kiosk'}
			</Button>
		</div>
	</header>

	{#if !kiosk && dashboard.brandingOpen}
		<BrandingPanel />
	{/if}

	{#if !kiosk && dashboard.pageId === 'classic'}
		<FilterBar
			clients={noc.clients}
			statuses={noc.statuses}
			clientFilter={noc.clientFilter}
			statusFilter={noc.statusFilter}
			onClient={(client) => noc.setClientFilter(client)}
			onStatus={(status) => noc.setStatusFilter(status)}
		/>
	{/if}

	{#if dashboard.editing && !kiosk}
		<div class="flex flex-col gap-2">
			{#each dashboard.page.tiles as tile, index (tile.id)}
				<div class="bg-card flex flex-wrap items-center justify-between gap-2 border px-3 py-2">
					<div>
						<div class="font-medium">{tile.title}</div>
						<div class="text-muted-foreground text-xs">
							{tile.visible ? 'Visible' : 'Hidden'} · position {index + 1}
						</div>
					</div>
					<div class="flex gap-2">
						<Button
							size="sm"
							variant="outline"
							disabled={index === 0}
							onclick={() => dashboard.moveTile(tile.id, -1)}>Up</Button
						>
						<Button
							size="sm"
							variant="outline"
							disabled={index === dashboard.page.tiles.length - 1}
							onclick={() => dashboard.moveTile(tile.id, 1)}>Down</Button
						>
						<Button
							size="sm"
							variant="outline"
							onclick={() => dashboard.setTileVisible(tile.id, !tile.visible)}
							>{tile.visible ? 'Hide' : 'Show'}</Button
						>
					</div>
				</div>
			{/each}
		</div>
	{:else if dashboard.pageId === 'wallboard'}
		<Wallboard tiles={dashboard.visibleTiles} />
	{:else}
		<div class="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
			{#each dashboard.visibleTiles as tile (tile.id)}
				{#if tile.kind === 'media'}
					<div class="lg:col-span-2">
						<NowPlaying />
					</div>
				{:else if tile.zone}
					<ZoneCard title={tile.title} zone={zoneState(tile.zone)} />
				{/if}
			{/each}
		</div>
	{/if}
</div>
