<script lang="ts">
	import { capList } from '$lib/lists';

	let {
		title,
		empty,
		rows,
		limit = 4,
		wall = false
	}: {
		title: string;
		empty: string;
		rows: { id: string; primary: string; secondary?: string; meta?: string; tone?: string }[];
		limit?: number;
		wall?: boolean;
	} = $props();

	const capped = $derived(capList(rows, limit));
</script>

<div class="min-h-0">
	<div
		class="text-muted-foreground mb-1 font-medium tracking-wide uppercase {wall
			? 'text-sm'
			: 'text-xs'}"
	>
		{title}
	</div>
	{#if rows.length === 0}
		<p class="text-muted-foreground {wall ? 'text-base' : 'text-sm'}">{empty}</p>
	{:else}
		<ul class="space-y-1">
			{#each capped.items as row (row.id)}
				<li
					class="flex items-start justify-between gap-3 border px-2 py-1.5 {wall
						? 'text-base'
						: 'text-sm'}"
				>
					<div class="min-w-0">
						<div class="truncate font-medium">{row.primary}</div>
						{#if row.secondary}
							<div class="text-muted-foreground truncate {wall ? 'text-sm' : 'text-xs'}">
								{row.secondary}
							</div>
						{/if}
					</div>
					{#if row.meta}
						<span
							class="shrink-0 font-medium {wall ? 'text-sm' : 'text-xs'} {row.tone ??
								'text-muted-foreground'}">{row.meta}</span
						>
					{/if}
				</li>
			{/each}
		</ul>
		{#if capped.remaining > 0}
			<p class="text-muted-foreground mt-1 {wall ? 'text-sm' : 'text-xs'}">
				{capped.remaining} more
			</p>
		{/if}
	{/if}
</div>
