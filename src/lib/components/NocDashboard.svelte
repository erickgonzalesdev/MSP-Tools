<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import { prefersReducedMotion } from '$lib/dashboard/criticalAlert';
	import { pollStatusText } from '$lib/dashboard/pollSchedule';
	import { measureScreenFit } from '$lib/dashboard/screenFit';
	import { dashboard } from '$lib/stores/dashboard.svelte';
	import { noc } from '$lib/stores/noc.svelte';
	import type { ZoneId } from '$lib/dashboard/types';
	import CalendarBoard from './CalendarBoard.svelte';
	import FeedsBoard from './FeedsBoard.svelte';
	import FilterBar from './FilterBar.svelte';
	import MapBoard from './MapBoard.svelte';
	import NowPlaying from './NowPlaying.svelte';
	import RecognitionCard from './RecognitionCard.svelte';
	import ReviewsCard from './ReviewsCard.svelte';
	import SettingsPanel from './SettingsPanel.svelte';
	import ZoneCard from './ZoneCard.svelte';

	let kiosk = $state(false);
	let innerWidth = $state(0);
	let innerHeight = $state(0);

	const panelOpen = $derived(!kiosk && dashboard.settingsOpen);
	const centeredLogo = $derived(
		Boolean(dashboard.doc.branding.logoDataUrl) && dashboard.doc.branding.logoPlacement === 'center'
	);
	const onMain = $derived(dashboard.screen === 'main');
	const mediaVisible = $derived(
		onMain && dashboard.visibleTiles.some((tile) => tile.kind === 'media')
	);
	const chromeHeight = $derived(
		(centeredLogo ? Math.max(fitLogoGuess(innerHeight), 88) : 84) +
			(!kiosk ? 52 : 0) +
			(mediaVisible ? 48 : 0) +
			28
	);
	const fit = $derived(
		measureScreenFit({
			innerWidth,
			innerHeight,
			editing: dashboard.editing,
			panelOpen,
			chromeHeight
		})
	);

	function fitLogoGuess(height: number): number {
		return height >= 1400 ? 128 : height >= 900 ? 112 : 80;
	}
	const zoneTiles = $derived(
		dashboard.visibleTiles.filter((tile) => tile.kind === 'zone' && tile.zone)
	);
	const mediaTiles = $derived(dashboard.visibleTiles.filter((tile) => tile.kind === 'media'));
	const miscTiles = $derived(
		dashboard.visibleTiles.filter((tile) => tile.kind === 'recognition' || tile.kind === 'reviews')
	);
	const pollLabel = $derived(
		pollStatusText(noc.paused, dashboard.doc.pollSchedule, new Date(noc.scheduleNow))
	);
	const flashScreen = $derived(noc.alertFlash && !prefersReducedMotion());
	const showConfetti = $derived(noc.reviewConfetti && !prefersReducedMotion());
	const tileBoard = $derived(dashboard.screen === 'main' || dashboard.screen === 'misc');

	onMount(() => {
		void dashboard.load().then(() => {
			dashboard.startWatch();
			noc.start();
		});
	});

	$effect(() => {
		if (!dashboard.ready) return;
		void dashboard.doc.feeds.closedToday;
		void dashboard.doc.feeds.reviews;
		void noc.pollAll();
	});
	onDestroy(() => {
		dashboard.stopWatch();
		noc.stop();
	});

	function zoneState(zone: ZoneId) {
		if (zone === 'network') return noc.network;
		if (zone === 'tickets') return noc.tickets;
		if (zone === 'security') return noc.security;
		return noc.business;
	}

	async function toggleKiosk() {
		kiosk = !kiosk;
		if (kiosk) {
			dashboard.setEditing(false);
			dashboard.settingsOpen = false;
			await document.documentElement.requestFullscreen?.().catch(() => undefined);
		} else if (document.fullscreenElement) {
			await document.exitFullscreen?.().catch(() => undefined);
		}
	}

	function toggleMute() {
		dashboard.setAlertMuted(!dashboard.doc.alertMuted);
		noc.armAlertAudio();
	}
</script>

<svelte:window bind:innerWidth bind:innerHeight />

<div
	class={[
		'relative flex flex-col gap-3 p-3',
		fit.fitted ? 'h-dvh overflow-hidden' : 'min-h-screen',
		kiosk ? 'bg-background' : '',
		flashScreen ? 'alert-flash' : ''
	]}
	data-screen-fit={fit.fitted ? 'true' : 'false'}
	data-screen={dashboard.screen}
>
	<header
		class={centeredLogo
			? 'grid shrink-0 grid-cols-1 items-center gap-3 md:grid-cols-[1fr_auto_1fr]'
			: 'flex shrink-0 flex-wrap items-center justify-between gap-3'}
	>
		<div class="flex min-w-0 items-center gap-3">
			{#if dashboard.doc.branding.logoDataUrl && !centeredLogo}
				<img
					src={dashboard.doc.branding.logoDataUrl}
					alt="Dashboard logo"
					class="w-auto object-contain"
					style:height="{fit.logoPx}px"
					style:max-width="{fit.logoPx * 3}px"
				/>
			{/if}
			<div class="min-w-0">
				<h1
					class="font-semibold tracking-tight"
					style:font-size="{fit.fitted ? fit.titlePx : 24}px"
				>
					Altec Network Operations Center
				</h1>
				<p class="text-muted-foreground" style:font-size="{fit.fitted ? fit.labelPx : 14}px">
					{pollLabel}
					{#if noc.lastPoll}
						· updated {new Date(noc.lastPoll).toLocaleTimeString()}
					{/if}
					· {dashboard.boardTitle}
				</p>
			</div>
		</div>
		{#if centeredLogo && dashboard.doc.branding.logoDataUrl}
			<img
				src={dashboard.doc.branding.logoDataUrl}
				alt="Dashboard logo"
				class="mx-auto w-auto object-contain"
				style:height="{fit.logoPx}px"
				style:max-width="{fit.logoPx * 3}px"
			/>
		{/if}
		<div class="flex flex-wrap justify-end gap-2">
			<label class="flex items-center gap-2 text-sm">
				<span class="sr-only">Board</span>
				<select
					class="border-input bg-background h-8 border px-2 text-sm"
					aria-label="Board"
					value={dashboard.screen}
					onchange={(event) =>
						dashboard.showScreen(
							(event.currentTarget as HTMLSelectElement).value as typeof dashboard.screen
						)}
				>
					{#each dashboard.boardChoices as board (board.id)}
						<option value={board.id}>{board.title}</option>
					{/each}
				</select>
			</label>
			{#if !kiosk}
				<Button
					size="sm"
					variant={dashboard.editing ? 'default' : 'outline'}
					onclick={() => dashboard.setEditing(!dashboard.editing)}
					>{dashboard.editing ? 'Done' : 'Edit'}</Button
				>
				<Button
					size="sm"
					variant={dashboard.settingsOpen ? 'default' : 'outline'}
					onclick={() => (dashboard.settingsOpen = !dashboard.settingsOpen)}>Settings</Button
				>
			{/if}
			<Button
				size="sm"
				variant={dashboard.doc.alertMuted ? 'default' : 'outline'}
				onclick={toggleMute}
			>
				{dashboard.doc.alertMuted ? 'Unmute alert' : 'Mute alert'}
			</Button>
			<Button size="sm" variant="outline" onclick={() => (noc.paused ? noc.resume() : noc.pause())}>
				{noc.paused ? 'Resume' : 'Pause'}
			</Button>
			<Button size="sm" variant="outline" onclick={() => void noc.pollAll()}>Refresh</Button>
			<Button size="sm" variant={kiosk ? 'default' : 'outline'} onclick={() => void toggleKiosk()}>
				{kiosk ? 'Exit kiosk' : 'Kiosk'}
			</Button>
		</div>
	</header>

	{#if noc.criticalAlert}
		<div
			class="border-destructive bg-destructive/15 text-destructive shrink-0 border px-4 py-2"
			role="alert"
		>
			<div class="font-semibold" style:font-size="{fit.fitted ? fit.titlePx : 18}px">
				Critical incident
			</div>
			{#each noc.criticalAlert as incident (incident.id)}
				<p style:font-size="{fit.fitted ? fit.rowPx : 14}px">
					{incident.client}: {incident.summary}
				</p>
			{/each}
		</div>
	{/if}

	{#if noc.reviewCelebration}
		<div class="border-primary bg-primary/10 shrink-0 border px-4 py-2" role="status">
			<div class="font-semibold" style:font-size="{fit.fitted ? fit.titlePx : 18}px">
				New Google review
			</div>
			{#each noc.reviewCelebration as review (review.id)}
				<p style:font-size="{fit.fitted ? fit.rowPx : 14}px">
					{review.author} · {review.stars} stars · {review.text}
				</p>
			{/each}
		</div>
	{/if}

	{#if !kiosk && dashboard.settingsOpen}
		<SettingsPanel />
	{/if}

	{#if !kiosk && onMain}
		<div class="shrink-0">
			<FilterBar
				clients={noc.clients}
				statuses={noc.statuses}
				clientFilter={noc.clientFilter}
				statusFilter={noc.statusFilter}
				onClient={(client) => noc.setClientFilter(client)}
				onStatus={(status) => noc.setStatusFilter(status)}
			/>
		</div>
	{/if}

	{#if dashboard.editing && !kiosk && tileBoard}
		<div class="flex flex-col gap-2">
			{#each dashboard.page.tiles as tile, index (tile.id)}
				<div class="bg-card flex flex-wrap items-center justify-between gap-2 border px-3 py-2">
					<div>
						<div class="font-medium">{tile.title}</div>
						<div class="text-muted-foreground text-xs">
							{tile.visible ? 'Visible' : 'Hidden'} · position {index + 1}
						</div>
					</div>
					<div class="flex gap-2">
						<Button
							size="sm"
							variant="outline"
							disabled={index === 0}
							onclick={() => dashboard.moveTile(tile.id, -1)}>Up</Button
						>
						<Button
							size="sm"
							variant="outline"
							disabled={index === dashboard.page.tiles.length - 1}
							onclick={() => dashboard.moveTile(tile.id, 1)}>Down</Button
						>
						<Button
							size="sm"
							variant="outline"
							onclick={() => dashboard.setTileVisible(tile.id, !tile.visible)}
							>{tile.visible ? 'Hide' : 'Show'}</Button
						>
					</div>
				</div>
			{/each}
		</div>
	{:else if onMain}
		<div class={fit.fitted ? 'flex min-h-0 flex-1 flex-col gap-2' : 'flex flex-col gap-4'}>
			<div
				class={fit.fitted
					? fit.stack
						? 'grid min-h-0 flex-1 grid-cols-1 grid-rows-4 gap-2'
						: 'grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-2'
					: 'grid grid-cols-1 items-start gap-4 lg:grid-cols-2'}
			>
				{#each zoneTiles as tile (tile.id)}
					{#if tile.zone}
						<ZoneCard title={tile.title} zone={zoneState(tile.zone)} {fit} />
					{/if}
				{/each}
			</div>
			{#each mediaTiles as tile (tile.id)}
				<NowPlaying compact={fit.fitted} />
			{/each}
		</div>
	{:else if dashboard.screen === 'misc'}
		<div
			class={fit.fitted
				? 'grid min-h-0 flex-1 grid-cols-1 gap-2 md:grid-cols-2'
				: 'grid grid-cols-1 gap-4 lg:grid-cols-2'}
		>
			{#each miscTiles as tile (tile.id)}
				{#if tile.kind === 'recognition'}
					<RecognitionCard title={tile.title} {fit} />
				{:else}
					<ReviewsCard title={tile.title} {fit} />
				{/if}
			{/each}
		</div>
	{:else if dashboard.screen === 'map'}
		<MapBoard {fit} />
	{:else if dashboard.screen === 'feeds'}
		{#key dashboard.doc.feeds.rss.join('\n')}
			<FeedsBoard {fit} />
		{/key}
	{:else}
		<CalendarBoard {fit} />
	{/if}

	{#if showConfetti}
		<div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
			{#each Array.from({ length: 24 }, (_, index) => index) as piece (piece)}
				<span
					class="confetti"
					style:left="{(piece * 17) % 100}%"
					style:animation-delay="{piece * 40}ms"
				></span>
			{/each}
		</div>
	{/if}
</div>

<style>
	.alert-flash {
		animation: alert-flash 2s ease-out;
	}

	@keyframes alert-flash {
		0%,
		35% {
			background-color: rgb(127 29 29);
		}
		100% {
			background-color: transparent;
		}
	}

	.confetti {
		position: absolute;
		top: -12px;
		width: 8px;
		height: 14px;
		background: #fbbf24;
		animation: confetti-fall 1.6s ease-in forwards;
	}

	.confetti:nth-child(3n) {
		background: #34d399;
	}

	.confetti:nth-child(3n + 1) {
		background: #60a5fa;
	}

	@keyframes confetti-fall {
		to {
			transform: translateY(110vh) rotate(240deg);
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.alert-flash,
		.confetti {
			animation: none;
		}
	}
</style>
