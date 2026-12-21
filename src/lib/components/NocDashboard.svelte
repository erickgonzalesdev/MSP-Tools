<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import { noc } from '$lib/stores/noc.svelte';
	import FilterBar from './FilterBar.svelte';
	import ZoneCard from './ZoneCard.svelte';

	let kiosk = $state(false);

	onMount(() => noc.start());
	onDestroy(() => noc.stop());

	async function toggleKiosk() {
		kiosk = !kiosk;
		if (kiosk) {
			await document.documentElement.requestFullscreen?.().catch(() => undefined);
		} else if (document.fullscreenElement) {
			await document.exitFullscreen?.().catch(() => undefined);
		}
	}
</script>

<div class="flex min-h-screen flex-col gap-4 p-4 {kiosk ? 'bg-background' : ''}">
	<header class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<h1 class="text-2xl font-semibold tracking-tight">Altec Network Operations Center</h1>
			<p class="text-muted-foreground text-sm">
				{noc.paused ? 'Polling paused' : 'Polling every 60s'}
				{#if noc.lastPoll}
					· updated {new Date(noc.lastPoll).toLocaleTimeString()}
				{/if}
			</p>
		</div>
		<div class="flex gap-2">
			<Button size="sm" variant="outline" onclick={() => (noc.paused ? noc.resume() : noc.pause())}>
				{noc.paused ? 'Resume' : 'Pause'}
			</Button>
			<Button size="sm" variant="outline" onclick={() => void noc.pollAll()}>Refresh</Button>
			<Button size="sm" variant={kiosk ? 'default' : 'outline'} onclick={() => void toggleKiosk()}>
				{kiosk ? 'Exit kiosk' : 'Kiosk'}
			</Button>
		</div>
	</header>

	{#if !kiosk}
		<FilterBar
			clients={noc.clients}
			statuses={noc.statuses}
			clientFilter={noc.clientFilter}
			statusFilter={noc.statusFilter}
			onClient={(client) => noc.setClientFilter(client)}
			onStatus={(status) => noc.setStatusFilter(status)}
		/>
	{/if}

	<div class="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
		<ZoneCard title="Network" zone={noc.network} />
		<ZoneCard title="Tickets & SLA" zone={noc.tickets} />
		<ZoneCard title="Security" zone={noc.security} />
		<ZoneCard title="Business" zone={noc.business} />
	</div>
</div>
