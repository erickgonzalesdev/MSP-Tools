<script lang="ts">
	import { onMount } from 'svelte';
	import { loadNews, relativeTime, safeHttpUrl, type NewsItem } from '$lib/dashboard/remote';
	import type { ScreenFit } from '$lib/dashboard/screenFit';
	import { dashboard } from '$lib/stores/dashboard.svelte';

	let { fit }: { fit: ScreenFit } = $props();

	let items = $state<NewsItem[]>([]);
	let errors = $state<string[]>([]);
	let loading = $state(true);
	let source = $state('all');
	let expanded = $state(false);

	const sources = $derived([...new Set(items.map((item) => item.source))]);
	const visible = $derived(items.filter((item) => source === 'all' || item.source === source));
	const shown = $derived(expanded ? visible : visible.slice(0, 12));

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
			errors = [cause instanceof Error ? cause.message : 'Could not load feeds.'];
		} finally {
			loading = false;
		}
	}
</script>

<section
	class="bg-card flex min-h-0 flex-1 flex-col gap-2 overflow-hidden border p-3"
	aria-label="Feeds"
>
	<div class="flex items-baseline justify-between gap-3">
		<h2 class="font-semibold" style:font-size="{fit.fitted ? fit.titlePx : 20}px">Feeds</h2>
		<p class="text-muted-foreground text-sm">
			{dashboard.doc.feeds.rss.length}
			{dashboard.doc.feeds.rss.length === 1 ? 'feed' : 'feeds'}
		</p>
	</div>
	{#if sources.length > 1}
		<div class="flex flex-wrap gap-2">
			<button
				class="border px-2 py-1 text-xs {source === 'all'
					? 'bg-accent text-accent-foreground'
					: ''}"
				onclick={() => (source = 'all')}
			>
				All
			</button>
			{#each sources as name (name)}
				<button
					class="border px-2 py-1 text-xs {source === name
						? 'bg-accent text-accent-foreground'
						: ''}"
					onclick={() => (source = name)}
				>
					{name}
				</button>
			{/each}
		</div>
	{/if}
	{#if loading}
		<p class="text-sm">Loading feeds.</p>
	{:else if visible.length === 0}
		<p class="text-sm">No feed items yet.</p>
	{:else}
		<ul class="min-h-0 flex-1 overflow-auto">
			{#each shown as item (item.id)}
				{@const href = safeHttpUrl(item.link)}
				<li class="flex gap-3 border-b py-2">
					{#if item.thumbnail}
						<img src={item.thumbnail} alt="" class="h-16 w-24 shrink-0 object-cover" />
					{/if}
					<div class="min-w-0">
						{#if href}
							<a
								class="font-medium hover:underline"
								style:font-size="{fit.fitted ? fit.rowPx : 15}px"
								{href}
								target="_blank"
								rel="noopener noreferrer"
							>
								{item.title}
							</a>
						{:else}
							<p class="font-medium" style:font-size="{fit.fitted ? fit.rowPx : 15}px">
								{item.title}
							</p>
						{/if}
						{#if item.description}
							<p class="text-muted-foreground mt-1 line-clamp-2 text-sm">{item.description}</p>
						{/if}
						<p class="text-muted-foreground mt-1 text-xs">
							{item.source}{#if item.author}
								· {item.author}{/if}{#if item.published}
								· {relativeTime(item.published)}{/if}
						</p>
					</div>
				</li>
			{/each}
		</ul>
		{#if visible.length > 12}
			<button class="self-start border px-2 py-1 text-xs" onclick={() => (expanded = !expanded)}>
				{expanded ? 'Show less' : 'Show more'}
			</button>
		{/if}
	{/if}
	{#each errors as error (error)}
		<p class="text-destructive text-sm">{error}</p>
	{/each}
</section>
