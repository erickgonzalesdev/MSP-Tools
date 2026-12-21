<script lang="ts">
	import type { Device } from '$lib/types';

	let { devices }: { devices: Device[] } = $props();

	function statusClass(status: Device['status']): string {
		if (status === 'online') return 'text-emerald-400';
		if (status === 'warning') return 'text-amber-400';
		if (status === 'offline') return 'text-red-400';
		return 'text-muted-foreground';
	}
</script>

<div class="min-h-0">
	<div class="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">Devices</div>
	{#if devices.length === 0}
		<p class="text-muted-foreground text-sm">No matching devices.</p>
	{:else}
		<ul class="max-h-56 space-y-2 overflow-auto pr-1">
			{#each devices as device (device.id)}
				<li class="flex items-start justify-between gap-3 rounded-md border px-3 py-2 text-sm">
					<div class="min-w-0">
						<div class="truncate font-medium">{device.name}</div>
						<div class="text-muted-foreground truncate text-xs">
							{device.client} · {device.source}{device.role ? ` · ${device.role}` : ''}
						</div>
					</div>
					<span class="shrink-0 text-xs font-medium uppercase {statusClass(device.status)}"
						>{device.status}</span
					>
				</li>
			{/each}
		</ul>
	{/if}
</div>
