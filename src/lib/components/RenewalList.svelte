<script lang="ts">
	import { capList, sortRenewals } from '$lib/lists';
	import type { Renewal } from '$lib/types';

	let { renewals, limit = 8 }: { renewals: Renewal[]; limit?: number } = $props();

	const capped = $derived(capList(sortRenewals(renewals), limit));
</script>

<div class="min-h-0">
	<div class="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">Renewals</div>
	{#if renewals.length === 0}
		<p class="text-muted-foreground text-sm">No renewals in the next 45 days.</p>
	{:else}
		<ul class="space-y-2">
			{#each capped.items as renewal (renewal.id)}
				<li class="border px-3 py-2 text-sm">
					<div class="truncate font-medium">{renewal.product}</div>
					<div class="text-muted-foreground mt-1 flex justify-between gap-3 text-xs">
						<span class="truncate">{renewal.client} · {renewal.quantity} licenses</span>
						<span class={renewal.daysUntil <= 14 ? 'text-amber-400' : ''}>
							{renewal.daysUntil}d
						</span>
					</div>
				</li>
			{/each}
		</ul>
		{#if capped.remaining > 0}
			<p class="text-muted-foreground mt-2 text-xs">
				{capped.remaining} more matching renewal{capped.remaining === 1 ? '' : 's'}
			</p>
		{/if}
	{/if}
</div>
