<script lang="ts">
	import type { Tone } from '$lib/types';
	import { toneClass } from '$lib/visuals';

	let {
		label,
		value,
		tone,
		wall = false,
		short = false,
		fitted = false,
		kpiPx = 20,
		labelPx = 12
	}: {
		label: string;
		value: string | number;
		tone?: Tone;
		wall?: boolean;
		short?: boolean;
		fitted?: boolean;
		kpiPx?: number;
		labelPx?: number;
	} = $props();
</script>

<div class="min-w-0 border px-2 py-1">
	<div
		class="text-muted-foreground font-medium uppercase {fitted
			? 'leading-tight tracking-tight'
			: wall
				? 'text-base leading-tight tracking-tight min-[2200px]:text-lg min-[3000px]:text-xl'
				: 'truncate text-xs tracking-wide'}"
		style:font-size={fitted ? `${labelPx}px` : undefined}
	>
		{label}
	</div>
	<div
		class="font-semibold tabular-nums {toneClass(tone)} {fitted
			? ''
			: wall
				? short
					? 'text-3xl'
					: 'text-4xl min-[2200px]:text-5xl min-[3000px]:text-6xl'
				: 'text-xl'}"
		style:font-size={fitted ? `${kpiPx}px` : undefined}
	>
		{value}
	</div>
</div>
