<script lang="ts">
	import * as Card from '$lib/components/ui/card';
	import type { ScreenFit } from '$lib/dashboard/screenFit';
	import { dashboard } from '$lib/stores/dashboard.svelte';
	import { noc } from '$lib/stores/noc.svelte';

	let { title, fit }: { title: string; fit: ScreenFit } = $props();

	const connected = $derived(dashboard.doc.feeds.closedToday.trim() !== '');
</script>

<Card.Root class="flex h-full min-h-0 flex-col overflow-hidden">
	<Card.Header class="shrink-0">
		<Card.Title style="font-size: {fit.fitted ? fit.titlePx : 20}px">{title}</Card.Title>
	</Card.Header>
	<Card.Content class="min-h-0 flex-1 overflow-auto">
		{#if !connected}
			<p class="text-muted-foreground" style:font-size="{fit.fitted ? fit.rowPx : 16}px">
				Technician feed is not connected.
			</p>
		{:else if noc.recognitionError && !noc.recognition}
			<p class="text-destructive" style:font-size="{fit.fitted ? fit.rowPx : 16}px">
				{noc.recognitionError}
			</p>
		{:else if !noc.recognition}
			<p class="text-muted-foreground">Loading technician counts…</p>
		{:else if noc.recognition.technicians.length === 0}
			<p class="text-muted-foreground">No technicians closed tickets today.</p>
		{:else}
			<div class="flex flex-col gap-2">
				{#each noc.recognition.technicians as technician (technician.name)}
					<div class="flex items-baseline justify-between gap-3 border-b pb-2">
						<div class="font-medium" style:font-size="{fit.fitted ? fit.rowPx : 16}px">
							{technician.name}
						</div>
						<div class="text-muted-foreground" style:font-size="{fit.fitted ? fit.labelPx : 14}px">
							{technician.closedToday} closed today · {technician.closedWithinSla} within SLA
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</Card.Content>
</Card.Root>
