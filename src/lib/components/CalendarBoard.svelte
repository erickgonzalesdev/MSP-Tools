<script lang="ts">
	import { onMount } from 'svelte';
	import { loadCalendar, type CalendarEvent } from '$lib/dashboard/remote';
	import type { ScreenFit } from '$lib/dashboard/screenFit';

	let { fit }: { fit: ScreenFit } = $props();

	let events = $state<CalendarEvent[]>([]);
	let note = $state('');
	let source = $state('');
	let loading = $state(true);

	onMount(() => {
		void refresh();
		const timer = setInterval(() => void refresh(), 5 * 60_000);
		return () => clearInterval(timer);
	});

	async function refresh() {
		try {
			const result = await loadCalendar();
			events = result.events;
			note = result.note;
			source = result.source;
		} catch (cause) {
			note = cause instanceof Error ? cause.message : 'Could not load the calendar.';
			events = [];
		} finally {
			loading = false;
		}
	}

	function when(value: string): string {
		const date = new Date(value);
		if (Number.isNaN(date.getTime())) return value;
		return date.toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' });
	}
</script>

<section
	class="bg-card flex min-h-0 flex-1 flex-col gap-2 overflow-hidden border p-3"
	aria-label="Calendar"
>
	<div class="flex items-baseline justify-between gap-3">
		<h2 class="font-semibold" style:font-size="{fit.fitted ? fit.titlePx : 20}px">Calendar</h2>
		<p class="text-muted-foreground text-sm">
			{source === 'halo' ? 'Halo' : source === 'ics' ? 'Calendar link' : 'Not connected'}
		</p>
	</div>
	{#if loading}
		<p class="text-sm">Loading calendar.</p>
	{:else if events.length === 0}
		<p class="text-sm">{note || 'No events in the next two days.'}</p>
	{:else}
		<ul class="min-h-0 flex-1 overflow-auto">
			{#each events as event (event.id)}
				<li class="border-b py-2">
					<p class="font-medium" style:font-size="{fit.fitted ? fit.rowPx : 15}px">{event.title}</p>
					<p class="text-muted-foreground text-xs">
						{when(event.start)}{#if event.client}
							· {event.client}{/if}{#if event.location}
							· {event.location}{/if}
					</p>
				</li>
			{/each}
		</ul>
	{/if}
</section>
