<script lang="ts">
	import * as Card from '$lib/components/ui/card';
	import type { ScreenFit } from '$lib/dashboard/screenFit';
	import { dashboard } from '$lib/stores/dashboard.svelte';
	import { noc } from '$lib/stores/noc.svelte';

	let { title, fit }: { title: string; fit: ScreenFit } = $props();

	const connected = $derived(dashboard.doc.feeds.reviews.trim() !== '');
</script>

<Card.Root class="flex h-full min-h-0 flex-col overflow-hidden">
	<Card.Header class="shrink-0">
		<Card.Title style="font-size: {fit.fitted ? fit.titlePx : 20}px">{title}</Card.Title>
	</Card.Header>
	<Card.Content class="min-h-0 flex-1 overflow-auto">
		{#if !connected}
			<p class="text-muted-foreground" style:font-size="{fit.fitted ? fit.rowPx : 16}px">
				Reviews feed is not connected.
			</p>
		{:else if noc.reviewsError && !noc.reviews}
			<p class="text-destructive" style:font-size="{fit.fitted ? fit.rowPx : 16}px">
				{noc.reviewsError}
			</p>
		{:else if !noc.reviews}
			<p class="text-muted-foreground">Loading reviews…</p>
		{:else if noc.reviews.length === 0}
			<p class="text-muted-foreground">No reviews yet.</p>
		{:else}
			<div class="flex flex-col gap-3">
				{#each noc.reviews as review (review.id)}
					<article class="border-b pb-2">
						<div class="flex items-baseline justify-between gap-3">
							<div class="font-medium" style:font-size="{fit.fitted ? fit.rowPx : 16}px">
								{review.author}
							</div>
							<div
								class="text-muted-foreground"
								style:font-size="{fit.fitted ? fit.labelPx : 14}px"
							>
								{review.stars} stars
							</div>
						</div>
						<p style:font-size="{fit.fitted ? fit.rowPx : 15}px">{review.text}</p>
						<p class="text-muted-foreground text-xs">
							{new Date(review.created).toLocaleString()}
						</p>
					</article>
				{/each}
			</div>
		{/if}
	</Card.Content>
</Card.Root>
