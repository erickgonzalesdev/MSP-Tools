<script lang="ts">
	import type { Tone } from '$lib/types';
	import { toneFill } from '$lib/visuals';

	let {
		label,
		value,
		tone,
		wall = false,
		fitted = false
	}: {
		label: string;
		value: number | null;
		tone: Tone;
		wall?: boolean;
		fitted?: boolean;
	} = $props();

	const clamped = $derived(value === null ? 0 : Math.max(0, Math.min(100, value)));
	const radius = 40;
	const length = Math.PI * radius;
	const dash = $derived((clamped / 100) * length);
</script>

<figure class="flex shrink-0 flex-col items-center" aria-label={label}>
	<svg
		viewBox="0 0 100 62"
		class={fitted
			? 'h-12 w-20'
			: wall
				? 'h-14 w-24 min-[2200px]:h-20 min-[2200px]:w-36'
				: 'h-16 w-28'}
	>
		<path
			d="M10 54 A40 40 0 0 1 90 54"
			fill="none"
			stroke="currentColor"
			class="text-border"
			stroke-width="10"
		></path>
		<path
			d="M10 54 A40 40 0 0 1 90 54"
			fill="none"
			stroke={toneFill(tone)}
			stroke-width="10"
			stroke-dasharray="{dash} {length}"
		></path>
		<text x="50" y="48" text-anchor="middle" class="fill-foreground text-lg font-semibold"
			>{value === null ? '—' : value}</text
		>
	</svg>
	<figcaption
		class="text-muted-foreground font-medium tracking-wide uppercase {wall
			? 'text-base'
			: 'text-xs'}"
	>
		{label}
	</figcaption>
</figure>
