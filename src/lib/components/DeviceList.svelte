<script lang="ts">
	import { capList, sortDevices } from '$lib/lists';
	import type { Device } from '$lib/types';

	let {
		devices,
		limit = 8,
		fitted = false,
		rowPx = 14,
		hideMore = false
	}: {
		devices: Device[];
		limit?: number;
		fitted?: boolean;
		rowPx?: number;
		hideMore?: boolean;
	} = $props();

	const ranked = $derived(
		fitted
			? sortDevices(devices).filter(
					(device) => device.status === 'offline' || device.status === 'warning'
				)
			: sortDevices(devices)
	);
	const capped = $derived(capList(ranked, limit));

	function statusClass(status: Device['status']): string {
		if (status === 'online') return 'text-emerald-400';
		if (status === 'warning') return 'text-amber-400';
		if (status === 'offline') return 'text-red-400';
		return 'text-muted-foreground';
	}
</script>

<div class="min-h-0">
	<div
		class="text-muted-foreground mb-1 text-xs font-medium tracking-wide uppercase"
		style:font-size={fitted ? `${Math.max(11, rowPx - 2)}px` : undefined}
	>
		{fitted ? 'Offline and warning devices' : 'Devices'}
	</div>
	{#if ranked.length === 0}
		<p class="text-muted-foreground text-sm">No matching devices.</p>
	{:else}
		<ul class={fitted ? 'space-y-1' : 'space-y-2'}>
			{#each capped.items as device (device.id)}
				<li
					class="flex items-start justify-between gap-3 border {fitted
						? 'px-2 py-0.5'
						: 'px-3 py-2 text-sm'}"
					style:font-size={fitted ? `${rowPx}px` : undefined}
				>
					<div class="min-w-0">
						<div class="truncate font-medium">{device.name}</div>
						{#if !fitted}
							<div class="text-muted-foreground truncate text-xs">
								{device.client} · {device.source}{device.role ? ` · ${device.role}` : ''}
								{#if device.lastContact}
									· last seen {new Date(device.lastContact).toLocaleString()}
								{/if}
							</div>
						{:else}
							<div
								class="text-muted-foreground truncate"
								style:font-size="{Math.max(11, rowPx - 2)}px"
							>
								{device.client} · {device.source}
							</div>
						{/if}
					</div>
					<span class="shrink-0 text-xs font-medium uppercase {statusClass(device.status)}"
						>{device.status}</span
					>
				</li>
			{/each}
		</ul>
		{#if capped.remaining > 0 && !hideMore}
			<p class="text-muted-foreground mt-1 text-xs">
				{capped.remaining} more matching device{capped.remaining === 1 ? '' : 's'}
			</p>
		{/if}
	{/if}
</div>
