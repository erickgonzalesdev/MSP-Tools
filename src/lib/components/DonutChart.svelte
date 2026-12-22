<script lang="ts">
	import type { ChartSlice } from '$lib/visuals';
	import { toneFill } from '$lib/visuals';

	let {
		title,
		slices,
		wall = false,
		tight = false,
		fitted = false,
		rowPx = 14
	}: {
		title: string;
		slices: ChartSlice[];
		wall?: boolean;
		tight?: boolean;
		fitted?: boolean;
		rowPx?: number;
	} = $props();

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

<figure class="flex min-w-0 items-center gap-2" aria-label={title}>
	<svg
		viewBox="0 0 96 96"
		class={fitted
			? tight
				? 'h-14 w-14 shrink-0'
				: 'h-20 w-20 shrink-0'
			: tight
				? 'h-16 w-16 shrink-0'
				: wall
					? 'h-24 w-24 shrink-0 min-[2200px]:h-36 min-[2200px]:w-36 min-[3000px]:h-44 min-[3000px]:w-44'
					: 'h-24 w-24 shrink-0'}
	>
		<circle
			cx="48"
			cy="48"
			r={radius}
			fill="none"
			stroke="currentColor"
			class="text-border"
			stroke-width="12"
		></circle>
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
				></circle>
			{/if}
		{/each}
		<text x="48" y="52" text-anchor="middle" class="fill-foreground text-base font-semibold"
			>{total}</text
		>
	</svg>
	<figcaption class="min-w-0">
		{#if !tight}
			<div
				class="text-muted-foreground mb-1 truncate font-medium tracking-wide uppercase {wall
					? 'text-base min-[2200px]:text-lg'
					: 'text-xs'}"
			>
				{title}
			</div>
		{/if}
		<ul
			class={fitted
				? 'space-y-0 leading-tight'
				: tight
					? 'space-y-0 text-sm leading-tight'
					: wall
						? 'space-y-0.5 text-lg min-[2200px]:text-2xl min-[3000px]:text-3xl'
						: 'space-y-0.5 text-sm'}
			style:font-size={fitted ? `${rowPx}px` : undefined}
		>
			{#each slices as slice (slice.id)}
				<li class="flex items-center justify-between gap-2">
					<span class="flex min-w-0 items-center gap-2">
						<span class="inline-block h-2 w-2 shrink-0" style:background={toneFill(slice.tone)}
						></span>
						<span class="truncate">{slice.label}</span>
					</span>
					<span class="shrink-0 font-medium tabular-nums">{slice.value}</span>
				</li>
			{/each}
		</ul>
	</figcaption>
</figure>
