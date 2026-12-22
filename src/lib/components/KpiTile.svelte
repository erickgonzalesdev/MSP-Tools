<script lang="ts">
	import type { Tone } from '$lib/types';
	import { toneClass } from '$lib/visuals';

	let {
		label,
		value,
		tone,
		wall = false,
		short = false
	}: { label: string; value: string | number; tone?: Tone; wall?: boolean; short?: boolean } = $props();
</script>

<div class="min-w-0 border px-2 py-1">
	<div
		class="text-muted-foreground font-medium uppercase {wall
			? 'text-base leading-tight tracking-tight min-[2200px]:text-lg min-[3000px]:text-xl'
			: 'truncate text-xs tracking-wide'}"
	>
		{label}
	</div>
	<div
		class="font-semibold tabular-nums {toneClass(tone)} {wall
			? short
				? 'text-3xl'
				: 'text-4xl min-[2200px]:text-5xl min-[3000px]:text-6xl'
			: 'text-xl'}"
	>
		{value}
	</div>
</div>
