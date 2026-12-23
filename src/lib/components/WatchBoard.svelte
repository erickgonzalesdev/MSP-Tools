<script lang="ts">
	import { onMount } from 'svelte';
	import { loadNews, type NewsItem } from '$lib/dashboard/remote';
	import type { ScreenFit } from '$lib/dashboard/screenFit';
	import { dashboard } from '$lib/stores/dashboard.svelte';

	let { fit }: { fit: ScreenFit } = $props();

	let items = $state<NewsItem[]>([]);
	let errors = $state<string[]>([]);
	let loading = $state(true);

	onMount(() => {
		void refresh();
		const timer = setInterval(() => void refresh(), 5 * 60_000);
		return () => clearInterval(timer);
	});

	async function refresh() {
		loading = items.length === 0;
		try {
			const result = await loadNews(dashboard.doc.feeds.rss);
			items = result.items;
			errors = result.errors;
		} catch (cause) {
			errors = [cause instanceof Error ? cause.message : 'Could not load news feeds.'];
		} finally {
			loading = false;
		}
	}
</script>

<section
	class="bg-card flex min-h-0 flex-1 flex-col gap-2 overflow-hidden border p-3"
	aria-label="Watch"
>
	<div class="flex items-baseline justify-between gap-3">
		<h2 class="font-semibold" style:font-size="{fit.fitted ? fit.titlePx : 20}px">Watch</h2>
		<p class="text-muted-foreground text-sm">
			{dashboard.doc.feeds.rss.length}
			{dashboard.doc.feeds.rss.length === 1 ? 'feed' : 'feeds'}
		</p>
	</div>
	{#if loading}
		<p class="text-sm">Loading feeds.</p>
	{:else if items.length === 0}
		<p class="text-sm">No feed items yet.</p>
	{:else}
		<ul class="min-h-0 flex-1 overflow-auto">
			{#each items as item (item.id)}
				<li class="border-b py-2">
					<p class="font-medium" style:font-size="{fit.fitted ? fit.rowPx : 15}px">{item.title}</p>
					<p class="text-muted-foreground text-xs">
						{item.source}{#if item.published}
							· {item.published}{/if}
					</p>
				</li>
			{/each}
		</ul>
	{/if}
	{#each errors as error (error)}
		<p class="text-destructive text-sm">{error}</p>
	{/each}
</section>
