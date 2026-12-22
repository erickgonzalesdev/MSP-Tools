<script lang="ts">
	import { capList, sortRenewals } from '$lib/lists';
	import type { Renewal } from '$lib/types';

	let {
		renewals,
		limit = 8,
		wall = false
	}: { renewals: Renewal[]; limit?: number; wall?: boolean } = $props();

	const capped = $derived(capList(sortRenewals(renewals), limit));
</script>

<div class="min-h-0">
	<div class="text-muted-foreground mb-1 font-medium tracking-wide uppercase {wall ? 'text-sm' : 'text-xs'}">
		Soonest renewals
	</div>
	{#if renewals.length === 0}
		<p class="text-muted-foreground {wall ? 'text-base' : 'text-sm'}">No renewals in the next 45 days.</p>
	{:else}
		<ul class="space-y-1">
			{#each capped.items as renewal (renewal.id)}
				<li class="border px-2 py-1.5 {wall ? 'text-base' : 'text-sm'}">
					<div class="truncate font-medium">{renewal.product}</div>
					<div class="text-muted-foreground mt-1 flex justify-between gap-3 {wall ? 'text-sm' : 'text-xs'}">
						<span class="truncate">{renewal.client} · {renewal.quantity} licenses</span>
						<span class={renewal.daysUntil <= 14 ? 'text-red-400' : ''}>{renewal.daysUntil}d</span>
					</div>
				</li>
			{/each}
		</ul>
		{#if capped.remaining > 0}
			<p class="text-muted-foreground mt-1 {wall ? 'text-sm' : 'text-xs'}">
				{capped.remaining} more matching renewal{capped.remaining === 1 ? '' : 's'}
			</p>
		{/if}
	{/if}
</div>
