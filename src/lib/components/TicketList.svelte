<script lang="ts">
	import { capList, sortTickets } from '$lib/lists';
	import type { Ticket } from '$lib/types';

	let {
		tickets,
		limit = 8,
		wall = false,
		short = false,
		fitted = false,
		rowPx = 14
	}: {
		tickets: Ticket[];
		limit?: number;
		wall?: boolean;
		short?: boolean;
		fitted?: boolean;
		rowPx?: number;
	} = $props();

	const capped = $derived(capList(sortTickets(tickets), limit));
</script>

<div class="min-h-0">
	{#if !short}
		<div class="text-muted-foreground mb-1 font-medium tracking-wide uppercase {wall ? 'text-base min-[2200px]:text-lg' : 'text-xs'}">
			Urgent tickets
		</div>
	{/if}
	{#if tickets.length === 0}
		<p class="text-muted-foreground {wall ? 'text-lg min-[2200px]:text-xl min-[3000px]:text-2xl' : 'text-sm'}">No matching tickets.</p>
	{:else}
		<ul class={wall ? 'space-y-0.5' : 'space-y-1'}>
			{#each capped.items as ticket (ticket.id)}
				<li
					class="border px-2 {fitted
						? 'py-0.5'
						: wall
							? short
								? 'py-0.5 text-lg min-[2200px]:text-xl'
								: 'py-1 text-lg min-[2200px]:text-2xl min-[3000px]:text-3xl'
							: 'py-1.5 text-sm'}"
					style:font-size={fitted ? `${rowPx}px` : undefined}
				>
					<div class="flex items-start justify-between gap-3">
						<div class="min-w-0">
							<div class="truncate font-medium">
								{ticket.summary}
								{#if short}
									<span class="text-muted-foreground font-normal"> · {ticket.client}</span>
								{/if}
							</div>
							{#if !wall}
								<div class="text-muted-foreground truncate text-xs">
									#{ticket.id} · {ticket.client} · {ticket.agent ?? 'Unassigned'}
								</div>
							{:else if !short}
								<div class="text-muted-foreground truncate text-sm">
									{ticket.client} · {ticket.agent ?? 'Unassigned'}
								</div>
							{/if}
						</div>
						<span
							class="shrink-0 font-medium {wall ? 'text-base' : 'text-xs'} {ticket.overdue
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
