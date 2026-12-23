<script lang="ts">
	import { onMount } from 'svelte';
	import L from 'leaflet';
	import 'leaflet/dist/leaflet.css';
	import { siteMarkers, type MapSite } from '$lib/dashboard/area';
	import { loadMap } from '$lib/dashboard/remote';
	import type { ScreenFit } from '$lib/dashboard/screenFit';
	import { noc } from '$lib/stores/noc.svelte';

	let { fit }: { fit: ScreenFit } = $props();

	let sites = $state<MapSite[]>([]);
	let note = $state('');
	let map: L.Map | null = null;

	const markers = $derived(
		siteMarkers(
			sites,
			noc.network.rollups ?? [],
			noc.tickets.tickets ?? [],
			noc.security.incidents ?? []
		)
	);
	const placed = $derived(markers.filter((site) => site.lat !== null && site.lon !== null));

	onMount(() => {
		void refresh();
		return () => {
			map?.remove();
			map = null;
		};
	});

	async function refresh() {
		try {
			const result = await loadMap();
			sites = result.sites;
			note = result.note;
		} catch (cause) {
			note = cause instanceof Error ? cause.message : 'Could not load Halo sites.';
			sites = [];
		}
	}

	function captureMap(node: HTMLDivElement) {
		map = L.map(node, { zoomControl: false, attributionControl: true }).setView([39.5, -98.35], 4);
		L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			maxZoom: 18,
			attribution: '&copy; OpenStreetMap'
		}).addTo(map);
		drawMarkers(placed);
		return () => {
			map?.remove();
			map = null;
		};
	}

	function drawMarkers(sitesToDraw: typeof placed) {
		if (!map) return;
		const current = map;
		current.eachLayer((layer) => {
			if (layer instanceof L.CircleMarker) current.removeLayer(layer);
		});
		const points: L.LatLngExpression[] = [];
		for (const site of sitesToDraw) {
			if (site.lat === null || site.lon === null) continue;
			const color =
				site.tone === 'critical' ? '#f87171' : site.tone === 'warn' ? '#fbbf24' : '#4ade80';
			L.circleMarker([site.lat, site.lon], {
				radius: 8,
				color,
				fillColor: color,
				fillOpacity: 0.85
			})
				.bindTooltip(`${site.client}: ${site.summary}`)
				.addTo(current);
			points.push([site.lat, site.lon]);
		}
		if (points.length > 0)
			current.fitBounds(L.latLngBounds(points), { padding: [24, 24], maxZoom: 10 });
		current.invalidateSize();
	}
</script>

<section
	class="grid min-h-0 flex-1 gap-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(16rem,0.8fr)]"
	aria-label="Area"
>
	<div
		class="bg-card min-h-64 overflow-hidden border"
		{@attach (node) => {
			const cleanup = captureMap(node);
			drawMarkers(placed);
			return cleanup;
		}}
	></div>
	<div class="bg-card flex min-h-0 flex-col gap-2 overflow-hidden border p-3">
		<h2 class="font-semibold" style:font-size="{fit.fitted ? fit.titlePx : 20}px">Sites</h2>
		{#if note}
			<p class="text-muted-foreground text-sm">{note}</p>
		{/if}
		<ul class="min-h-0 flex-1 overflow-auto">
			{#each markers as site (site.id)}
				<li class="border-b py-2">
					<p class="font-medium" style:font-size="{fit.fitted ? fit.rowPx : 15}px">{site.client}</p>
					<p class="text-muted-foreground text-xs">{site.name} · {site.summary}</p>
				</li>
			{:else}
				<li class="text-sm">No Halo sites are on the map yet.</li>
			{/each}
		</ul>
	</div>
</section>
