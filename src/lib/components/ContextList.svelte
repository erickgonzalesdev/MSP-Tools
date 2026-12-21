<script lang="ts">
	import { capList } from '$lib/lists';

	let {
		title,
		empty,
		rows,
		limit = 4
	}: {
		title: string;
		empty: string;
		rows: { id: string; primary: string; secondary?: string; meta?: string; tone?: string }[];
		limit?: number;
	} = $props();

	const capped = $derived(capList(rows, limit));
</script>

<div class="min-h-0">
	<div class="text-muted-foreground mb-1 text-xs font-medium tracking-wide uppercase">{title}</div>
	{#if rows.length === 0}
		<p class="text-muted-foreground text-sm">{empty}</p>
	{:else}
		<ul class="space-y-1">
			{#each capped.items as row (row.id)}
				<li class="flex items-start justify-between gap-3 border px-2 py-1.5 text-sm">
					<div class="min-w-0">
						<div class="truncate font-medium">{row.primary}</div>
						{#if row.secondary}
							<div class="text-muted-foreground truncate text-xs">{row.secondary}</div>
						{/if}
					</div>
					{#if row.meta}
						<span class="shrink-0 text-xs font-medium {row.tone ?? 'text-muted-foreground'}"
							>{row.meta}</span
						>
					{/if}
				</li>
			{/each}
		</ul>
		{#if capped.remaining > 0}
			<p class="text-muted-foreground mt-1 text-xs">{capped.remaining} more</p>
		{/if}
	{/if}
</div>
