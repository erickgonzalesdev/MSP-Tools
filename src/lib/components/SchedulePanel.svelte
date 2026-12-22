<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { browserTimeZone, DEFAULT_SCHEDULE_DAYS } from '$lib/dashboard/pollSchedule';
	import { dashboard } from '$lib/stores/dashboard.svelte';

	const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

	let start = $state(dashboard.doc.pollSchedule?.start ?? '08:00');
	let end = $state(dashboard.doc.pollSchedule?.end ?? '17:00');
	let days = $state<number[]>(dashboard.doc.pollSchedule?.days ?? [...DEFAULT_SCHEDULE_DAYS]);
	let timeZone = $state(dashboard.doc.pollSchedule?.timeZone ?? browserTimeZone());

	function toggleDay(day: number) {
		days = days.includes(day)
			? days.filter((value) => value !== day)
			: [...days, day].sort((a, b) => a - b);
	}

	function saveSchedule() {
		dashboard.setPollSchedule({ start, end, days, timeZone });
	}
</script>

<div class="bg-card flex flex-col gap-4 border p-4">
	<div class="flex flex-wrap items-end gap-4">
		<label class="flex flex-col gap-1 text-sm">
			<span class="text-muted-foreground">Start</span>
			<Input type="time" bind:value={start} />
		</label>
		<label class="flex flex-col gap-1 text-sm">
			<span class="text-muted-foreground">End</span>
			<Input type="time" bind:value={end} />
		</label>
		<label class="flex min-w-56 flex-1 flex-col gap-1 text-sm">
			<span class="text-muted-foreground">Timezone</span>
			<Input bind:value={timeZone} />
		</label>
	</div>

	<div class="flex flex-wrap gap-2">
		{#each dayLabels as label, day (label)}
			<Button
				size="sm"
				variant={days.includes(day) ? 'default' : 'outline'}
				onclick={() => toggleDay(day)}
			>
				{label}
			</Button>
		{/each}
	</div>

	{#if dashboard.scheduleError}
		<p class="text-destructive text-sm">{dashboard.scheduleError}</p>
	{/if}

	<div class="flex flex-wrap gap-2">
		<Button size="sm" onclick={saveSchedule}>Save schedule</Button>
		<Button size="sm" variant="outline" onclick={() => dashboard.setPollSchedule(null)}>
			Poll all day
		</Button>
	</div>
</div>
