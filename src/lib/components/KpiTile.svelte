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

<div class="border px-2 py-1.5 {wall ? 'min-w-0' : ''}">
	<div class="text-muted-foreground truncate font-medium tracking-wide uppercase {wall ? 'text-sm' : 'text-xs'}">
		{label}
	</div>
	<div class="font-semibold tabular-nums {toneClass(tone)} {wall ? 'text-3xl 2xl:text-5xl' : 'text-xl'}">
		{value}
	</div>
</div>
