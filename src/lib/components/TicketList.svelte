<script lang="ts">
	import { capList, sortTickets } from '$lib/lists';
	import type { Ticket } from '$lib/types';

	let { tickets }: { tickets: Ticket[] } = $props();

	const capped = $derived(capList(sortTickets(tickets)));
</script>

<div class="min-h-0">
	<div class="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">Tickets</div>
	{#if tickets.length === 0}
		<p class="text-muted-foreground text-sm">No matching tickets.</p>
	{:else}
		<ul class="space-y-2">
			{#each capped.items as ticket (ticket.id)}
				<li class="border px-3 py-2 text-sm">
					<div class="flex items-start justify-between gap-3">
						<div class="min-w-0">
							<div class="truncate font-medium">{ticket.summary}</div>
							<div class="text-muted-foreground truncate text-xs">
								#{ticket.id} · {ticket.client}{ticket.agent ? ` · ${ticket.agent}` : ''}
							</div>
						</div>
						<span
							class="shrink-0 text-xs font-medium {ticket.overdue
								? 'text-red-400'
								: 'text-muted-foreground'}"
							>{ticket.overdue ? 'Overdue' : (ticket.dueIn ?? '')}</span
						>
					</div>
					<div class="text-muted-foreground mt-1 text-xs">
						{ticket.status ?? 'Open'}{ticket.priority ? ` · ${ticket.priority}` : ''}
					</div>
				</li>
			{/each}
		</ul>
		{#if capped.remaining > 0}
			<p class="text-muted-foreground mt-2 text-xs">
				{capped.remaining} more matching ticket{capped.remaining === 1 ? '' : 's'}
			</p>
		{/if}
	{/if}
</div>
