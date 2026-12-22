<script lang="ts">
	import type { ChartSlice } from '$lib/visuals';
	import { toneFill } from '$lib/visuals';

	let {
		title,
		rows,
		max,
		wall = false,
		suffix = '',
		fitted = false,
		rowPx = 14,
		labelPx = 12
	}: {
		title: string;
		rows: ChartSlice[];
		max?: number;
		wall?: boolean;
		suffix?: string;
		fitted?: boolean;
		rowPx?: number;
		labelPx?: number;
	} = $props();

	const ceiling = $derived(max ?? Math.max(1, ...rows.map((row) => row.value)));
</script>

<div class="min-w-0">
	<div
		class="text-muted-foreground mb-1 font-medium tracking-wide uppercase {fitted
			? ''
			: wall
				? 'text-base min-[2200px]:text-lg min-[3000px]:text-xl'
				: 'text-xs'}"
		style:font-size={fitted ? `${labelPx}px` : undefined}
	>
		{title}
	</div>
	{#if rows.length === 0}
		<p
			class="text-muted-foreground {wall
				? 'text-lg min-[2200px]:text-xl min-[3000px]:text-2xl'
				: 'text-sm'}"
		>
			No rows to chart.
		</p>
	{:else}
		<ul class={wall ? 'space-y-0.5' : 'space-y-1'}>
			{#each rows as row (row.id)}
				<li class="min-w-0">
					<div
						class="flex items-baseline justify-between gap-2 leading-tight {fitted
							? ''
							: wall
								? 'text-lg min-[2200px]:text-2xl min-[3000px]:text-3xl'
								: 'text-sm'}"
						style:font-size={fitted ? `${rowPx}px` : undefined}
					>
						<span class="min-w-0 truncate">{row.label}</span>
						<span class="shrink-0 font-medium tabular-nums">{row.value}{suffix}</span>
					</div>
					<div class="bg-muted mt-0.5 h-1 w-full">
						<div
							class="h-1"
							style:width="{Math.max(0, Math.min(100, (row.value / ceiling) * 100))}%"
							style:background={toneFill(row.tone)}
						></div>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</div>
