<script lang="ts">
	import { capList, sortRenewals } from '$lib/lists';
	import type { Renewal } from '$lib/types';

	let {
		renewals,
		limit = 8,
		wall = false,
		short = false,
		fitted = false,
		rowPx = 14,
		hideMore = false
	}: {
		renewals: Renewal[];
		limit?: number;
		wall?: boolean;
		short?: boolean;
		fitted?: boolean;
		rowPx?: number;
		hideMore?: boolean;
	} = $props();

	const capped = $derived(capList(sortRenewals(renewals), limit));
</script>

<div class="min-h-0">
	{#if !short}
		<div
			class="text-muted-foreground mb-1 font-medium tracking-wide uppercase {wall
				? 'text-base min-[2200px]:text-lg'
				: 'text-xs'}"
		>
			Soonest renewals
		</div>
	{/if}
	{#if renewals.length === 0}
		<p class="text-muted-foreground {wall ? 'text-lg min-[2200px]:text-xl' : 'text-sm'}">
			No renewals in the next 45 days.
		</p>
	{:else}
		<ul class="space-y-1">
			{#each capped.items as renewal (renewal.id)}
				<li
					class="border px-2 {fitted ? 'flex items-center overflow-hidden py-0' : 'py-1.5'} {fitted
						? ''
						: wall
							? 'text-lg min-[2200px]:text-2xl min-[3000px]:text-3xl'
							: 'text-sm'}"
					style:font-size={fitted ? `${rowPx}px` : undefined}
					style:height={fitted ? `${rowPx + 16}px` : undefined}
				>
					<div class="flex w-full items-baseline justify-between gap-3">
						<div class="min-w-0 truncate font-medium">
							{renewal.product}
							<span class="text-muted-foreground font-normal"> · {renewal.client}</span>
						</div>
						<span class="shrink-0 {renewal.daysUntil <= 14 ? 'text-red-400' : ''}"
							>{renewal.daysUntil}d</span
						>
					</div>
				</li>
			{/each}
		</ul>
		{#if capped.remaining > 0 && !short && !hideMore}
			<p class="text-muted-foreground mt-1 {wall ? 'text-sm' : 'text-xs'}">
				{capped.remaining} more matching renewal{capped.remaining === 1 ? '' : 's'}
			</p>
		{/if}
	{/if}
</div>
