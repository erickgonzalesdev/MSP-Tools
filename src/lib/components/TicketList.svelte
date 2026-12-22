<script lang="ts">
	import { capList, sortTickets } from '$lib/lists';
	import type { Ticket } from '$lib/types';

	let { tickets, limit = 8, wall = false }: { tickets: Ticket[]; limit?: number; wall?: boolean } =
		$props();

	const capped = $derived(capList(sortTickets(tickets), limit));
</script>

<div class="min-h-0">
	<div class="text-muted-foreground mb-1 font-medium tracking-wide uppercase {wall ? 'text-sm' : 'text-xs'}">
		Urgent tickets
	</div>
	{#if tickets.length === 0}
		<p class="text-muted-foreground {wall ? 'text-base' : 'text-sm'}">No matching tickets.</p>
	{:else}
		<ul class={wall ? 'space-y-0.5' : 'space-y-1'}>
			{#each capped.items as ticket (ticket.id)}
				<li class="border px-2 {wall ? 'py-1 text-sm' : 'py-1.5 text-sm'}">
					<div class="flex items-start justify-between gap-3">
						<div class="min-w-0">
							<div class="truncate font-medium">{ticket.summary}</div>
							{#if !wall}
								<div class="text-muted-foreground truncate text-xs">
									#{ticket.id} · {ticket.client} · {ticket.agent ?? 'Unassigned'}
								</div>
							{:else}
								<div class="text-muted-foreground truncate text-xs">
									{ticket.client} · {ticket.agent ?? 'Unassigned'}
								</div>
							{/if}
						</div>
						<span
							class="shrink-0 font-medium {wall ? 'text-sm' : 'text-xs'} {ticket.overdue
								? 'text-red-400'
								: 'text-muted-foreground'}"
							>{ticket.overdue ? 'Overdue' : (ticket.dueIn ?? '')}</span
						>
					</div>
				</li>
			{/each}
		</ul>
		{#if capped.remaining > 0 && !wall}
			<p class="text-muted-foreground mt-1 {wall ? 'text-sm' : 'text-xs'}">
				{capped.remaining} more matching ticket{capped.remaining === 1 ? '' : 's'}
			</p>
		{/if}
	{/if}
</div>
