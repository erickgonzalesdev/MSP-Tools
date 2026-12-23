<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import {
		clampVolume,
		desktopMediaAvailable,
		readNowPlaying,
		sendMediaAction,
		setMediaVolume,
		type MediaAction,
		type NowPlaying
	} from '$lib/media/playback';

	let { compact = false }: { compact?: boolean } = $props();

	const desktop = desktopMediaAvailable();
	let snapshot = $state<NowPlaying | null>(null);
	let error = $state<string | null>(null);
	let volume = $state(0);
	let adjustingVolume = $state(false);
	let volumeTask: Promise<void> = Promise.resolve();
	let timer: ReturnType<typeof setInterval> | undefined;

	const playing = $derived(snapshot?.status === 'playing');
	const hasTrack = $derived(Boolean(snapshot?.title));
	const volumeReady = $derived(desktop && snapshot?.volume != null);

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
			if (!adjustingVolume && snapshot.volume != null) volume = snapshot.volume;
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

	async function changeVolume(event: Event) {
		const next = clampVolume(Number((event.currentTarget as HTMLInputElement).value));
		volume = next;
		adjustingVolume = true;
		volumeTask = setMediaVolume(next).then(
			() => {
				error = null;
			},
			(cause: unknown) => {
				error = cause instanceof Error ? cause.message : 'Could not change the volume.';
			}
		);
		await volumeTask;
	}

	async function finishVolume() {
		await volumeTask;
		adjustingVolume = false;
		await refresh();
	}
</script>

<section
	class={compact
		? 'bg-card flex h-10 shrink-0 items-center justify-between gap-3 overflow-hidden border px-3'
		: 'bg-card border p-4'}
	aria-label="Now playing"
>
	<div class={compact ? 'flex min-w-0 items-center gap-3' : ''}>
		<div
			class="text-muted-foreground shrink-0 font-medium tracking-wide uppercase {compact
				? 'text-xs'
				: 'text-sm'}"
		>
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

	<div
		class={compact ? 'flex shrink-0 items-center gap-2' : 'mt-4 flex flex-wrap items-center gap-2'}
	>
		<label class="flex items-center gap-2 text-xs">
			<span class="text-muted-foreground">Volume</span>
			<input
				class="accent-primary h-1.5 w-24"
				type="range"
				min="0"
				max="100"
				step="1"
				aria-label="Volume"
				disabled={!volumeReady}
				value={volume}
				onpointerdown={() => (adjustingVolume = true)}
				onpointerup={() => void finishVolume()}
				onpointercancel={() => void finishVolume()}
				oninput={(event) => void changeVolume(event)}
				onchange={() => void finishVolume()}
			/>
			<span class="text-muted-foreground w-8 tabular-nums">{volumeReady ? volume : '—'}</span>
		</label>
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
