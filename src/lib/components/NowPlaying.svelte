<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import {
		desktopMediaAvailable,
		readNowPlaying,
		sendMediaAction,
		type MediaAction,
		type NowPlaying
	} from '$lib/media/playback';

	let { compact = false }: { compact?: boolean } = $props();

	const desktop = desktopMediaAvailable();
	let snapshot = $state<NowPlaying | null>(null);
	let error = $state<string | null>(null);
	let timer: ReturnType<typeof setInterval> | undefined;

	const playing = $derived(snapshot?.status === 'playing');
	const hasTrack = $derived(Boolean(snapshot?.title));

	onMount(() => {
		if (!desktop) return;
		void refresh();
		timer = setInterval(() => void refresh(), 1000);
	});

	onDestroy(() => {
		if (timer) clearInterval(timer);
	});

	async function refresh() {
		try {
			snapshot = await readNowPlaying();
			error = null;
		} catch (cause) {
			error = cause instanceof Error ? cause.message : 'Could not read Spotify playback.';
		}
	}

	async function control(action: MediaAction) {
		if (!desktop) return;
		try {
			await sendMediaAction(action);
			await refresh();
		} catch (cause) {
			error = cause instanceof Error ? cause.message : 'Could not control Spotify.';
		}
	}
</script>

<section
	class={compact
		? 'bg-card flex h-12 shrink-0 items-center justify-between gap-3 overflow-hidden border px-3'
		: 'bg-card border p-4'}
	aria-label="Now playing"
>
	<div class={compact ? 'flex min-w-0 items-center gap-3' : ''}>
		<div class="text-muted-foreground shrink-0 text-sm font-medium tracking-wide uppercase">
			Now playing
		</div>
		{#if !desktop}
			<p class={compact ? 'truncate text-sm' : 'mt-3 text-sm'}>
				Playback control needs the desktop app.
			</p>
		{:else if error}
			<p class="text-destructive {compact ? 'truncate text-sm' : 'mt-3 text-sm'}">{error}</p>
		{:else if !hasTrack}
			<p class={compact ? 'truncate text-sm' : 'mt-3 text-sm'}>Nothing is playing.</p>
		{:else}
			<p class={compact ? 'truncate text-sm font-semibold' : 'mt-3 text-xl font-semibold'}>
				{snapshot?.title}
			</p>
			<p class="text-muted-foreground truncate text-sm">{snapshot?.artist ?? 'Unknown artist'}</p>
			{#if !compact}
				<p class="mt-1 text-sm">{playing ? 'Playing' : 'Paused'}</p>
			{/if}
		{/if}
	</div>

	<div class={compact ? 'flex shrink-0 gap-2' : 'mt-4 flex flex-wrap gap-2'}>
		<Button
			size="sm"
			variant="outline"
			disabled={!desktop || !hasTrack}
			onclick={() => void control('previous')}>Previous</Button
		>
		<Button
			size="sm"
			variant="outline"
			disabled={!desktop || !hasTrack}
			onclick={() => void control(playing ? 'pause' : 'play')}>{playing ? 'Pause' : 'Play'}</Button
		>
		<Button
			size="sm"
			variant="outline"
			disabled={!desktop || !hasTrack}
			onclick={() => void control('next')}>Next</Button
		>
	</div>
</section>
