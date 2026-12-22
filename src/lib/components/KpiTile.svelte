<script lang="ts">
	import type { Tone } from '$lib/types';
	import { toneClass } from '$lib/visuals';

	let {
		label,
		value,
		tone,
		wall = false
	}: { label: string; value: string | number; tone?: Tone; wall?: boolean } = $props();
</script>

<div class="min-w-0 border px-2 py-1">
	<div
		class="text-muted-foreground font-medium uppercase {wall
			? 'text-[11px] leading-tight tracking-tight'
			: 'truncate text-xs tracking-wide'}"
	>
		{label}
	</div>
	<div
		class="font-semibold tabular-nums {toneClass(tone)} {wall
			? 'text-3xl min-[2200px]:text-4xl min-[3000px]:text-5xl'
			: 'text-xl'}"
	>
		{value}
	</div>
</div>
