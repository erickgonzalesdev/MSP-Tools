<script lang="ts">
	import type { ChartSlice } from '$lib/visuals';
	import { toneFill } from '$lib/visuals';

	let {
		title,
		rows,
		max,
		wall = false,
		suffix = ''
	}: { title: string; rows: ChartSlice[]; max?: number; wall?: boolean; suffix?: string } = $props();

	const ceiling = $derived(max ?? Math.max(1, ...rows.map((row) => row.value)));
</script>

<div class="min-w-0">
	<div class="text-muted-foreground mb-1 font-medium tracking-wide uppercase {wall ? 'text-sm' : 'text-xs'}">
		{title}
	</div>
	{#if rows.length === 0}
		<p class="text-muted-foreground {wall ? 'text-base' : 'text-sm'}">No rows to chart.</p>
	{:else}
		<ul class="space-y-1.5">
			{#each rows as row (row.id)}
				<li>
					<div class="mb-0.5 flex items-center justify-between gap-2 {wall ? 'text-base' : 'text-sm'}">
						<span class="truncate">{row.label}</span>
						<span class="tabular-nums font-medium">{row.value}{suffix}</span>
					</div>
					<div class="bg-muted h-2 w-full">
						<div
							class="h-2"
							style:width="{Math.max(0, Math.min(100, (row.value / ceiling) * 100))}%"
							style:background={toneFill(row.tone)}
						></div>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</div>
