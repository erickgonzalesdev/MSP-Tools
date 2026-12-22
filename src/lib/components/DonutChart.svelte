<script lang="ts">
	import type { ChartSlice } from '$lib/visuals';
	import { toneFill } from '$lib/visuals';

	let {
		title,
		slices,
		wall = false
	}: { title: string; slices: ChartSlice[]; wall?: boolean } = $props();

	const total = $derived(slices.reduce((sum, slice) => sum + slice.value, 0));
	const radius = 36;
	const circumference = 2 * Math.PI * radius;

	const arcs = $derived.by(() => {
		let offset = 0;
		return slices.map((slice) => {
			const portion = total > 0 ? slice.value / total : 0;
			const length = portion * circumference;
			const arc = { ...slice, length, offset };
			offset += length;
			return arc;
		});
	});
</script>

<figure class="flex min-w-0 items-center gap-3" aria-label={title}>
	<svg viewBox="0 0 96 96" class={wall ? 'h-24 w-24 shrink-0 2xl:h-32 2xl:w-32' : 'h-24 w-24 shrink-0'}>
		<circle cx="48" cy="48" r={radius} fill="none" stroke="currentColor" class="text-border" stroke-width="12" />
		{#each arcs as arc (arc.id)}
			{#if arc.length > 0}
				<circle
					cx="48"
					cy="48"
					r={radius}
					fill="none"
					stroke={toneFill(arc.tone)}
					stroke-width="12"
					stroke-dasharray="{arc.length} {circumference - arc.length}"
					stroke-dashoffset={-arc.offset}
					transform="rotate(-90 48 48)"
				/>
			{/if}
		{/each}
		<text
			x="48"
			y="52"
			text-anchor="middle"
			class="fill-foreground font-semibold {wall ? 'text-lg' : 'text-base'}"
			>{total}</text
		>
	</svg>
	<figcaption class="min-w-0">
		<div class="text-muted-foreground mb-1 font-medium tracking-wide uppercase {wall ? 'text-sm' : 'text-xs'}">
			{title}
		</div>
		<ul class="space-y-0.5 {wall ? 'text-base' : 'text-sm'}">
			{#each slices as slice (slice.id)}
				<li class="flex items-center justify-between gap-3">
					<span class="flex min-w-0 items-center gap-2">
						<span class="inline-block h-2.5 w-2.5 shrink-0" style:background={toneFill(slice.tone)}></span>
						<span class="truncate">{slice.label}</span>
					</span>
					<span class="tabular-nums font-medium">{slice.value}</span>
				</li>
			{/each}
		</ul>
	</figcaption>
</figure>
