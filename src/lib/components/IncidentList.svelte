<script lang="ts">
	import { capList, sortIncidents } from '$lib/lists';
	import type { SecurityIncident } from '$lib/types';

	let {
		incidents,
		limit = 8,
		wall = false
	}: { incidents: SecurityIncident[]; limit?: number; wall?: boolean } = $props();

	const capped = $derived(capList(sortIncidents(incidents), limit));

	function severityClass(severity: string | undefined): string {
		const value = severity?.toLowerCase();
		if (value === 'critical' || value === 'high') return 'text-red-400';
		if (value === 'low') return 'text-amber-400';
		return 'text-muted-foreground';
	}
</script>

<div class="min-h-0">
	<div class="text-muted-foreground mb-1 font-medium tracking-wide uppercase {wall ? 'text-sm' : 'text-xs'}">
		Incidents
	</div>
	{#if incidents.length === 0}
		<p class="text-muted-foreground {wall ? 'text-base' : 'text-sm'}">No open incidents.</p>
	{:else}
		<ul class="space-y-1">
			{#each capped.items as incident (incident.id)}
				<li class="border px-2 py-1.5 {wall ? 'text-base' : 'text-sm'}">
					<div class="truncate font-medium">{incident.summary}</div>
					<div class="text-muted-foreground mt-1 flex justify-between gap-3 {wall ? 'text-sm' : 'text-xs'}">
						<span class="truncate">{incident.client}</span>
						<span class="shrink-0 uppercase {severityClass(incident.severity)}"
							>{incident.severity ?? 'unknown'}</span
						>
					</div>
				</li>
			{/each}
		</ul>
		{#if capped.remaining > 0}
			<p class="text-muted-foreground mt-1 {wall ? 'text-sm' : 'text-xs'}">
				{capped.remaining} more matching incident{capped.remaining === 1 ? '' : 's'}
			</p>
		{/if}
	{/if}
</div>
