<script lang="ts">
	import type { SecurityIncident } from '$lib/types';

	let { incidents }: { incidents: SecurityIncident[] } = $props();

	function severityClass(severity: string | undefined): string {
		const value = severity?.toLowerCase();
		if (value === 'critical' || value === 'high') return 'text-red-400';
		if (value === 'low') return 'text-amber-400';
		return 'text-muted-foreground';
	}
</script>

<div class="min-h-0">
	<div class="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
		Incidents
	</div>
	{#if incidents.length === 0}
		<p class="text-muted-foreground text-sm">No open incidents.</p>
	{:else}
		<ul class="max-h-56 space-y-2 overflow-auto pr-1">
			{#each incidents as incident (incident.id)}
				<li class="rounded-md border px-3 py-2 text-sm">
					<div class="truncate font-medium">{incident.summary}</div>
					<div class="text-muted-foreground mt-1 flex justify-between gap-3 text-xs">
						<span class="truncate">{incident.client}</span>
						<span class="shrink-0 uppercase {severityClass(incident.severity)}"
							>{incident.severity ?? 'unknown'}</span
						>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</div>
