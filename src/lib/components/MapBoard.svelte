<script lang="ts">
	import { onMount } from 'svelte';
	import L from 'leaflet';
	import 'leaflet/dist/leaflet.css';
	import { clientOutages, siteMarkers, type MapSite } from '$lib/dashboard/map';
	import { loadMap, loadWeather, type SiteWeather } from '$lib/dashboard/remote';
	import type { ScreenFit } from '$lib/dashboard/screenFit';
	import { noc } from '$lib/stores/noc.svelte';

	let { fit }: { fit: ScreenFit } = $props();

	let sites = $state<MapSite[]>([]);
	let note = $state('');
	let weather = $state<SiteWeather[]>([]);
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
	const outages = $derived(
		clientOutages(
			sites,
			noc.network.rollups ?? [],
			noc.tickets.tickets ?? [],
			noc.security.incidents ?? []
		)
	);
	const offlineCount = $derived(outages.reduce((sum, row) => sum + row.offline, 0));
	const incidentCount = $derived(outages.reduce((sum, row) => sum + row.incidents, 0));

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
			const points = result.sites
				.filter((site) => site.lat !== null && site.lon !== null)
				.map((site) => ({ lat: site.lat as number, lon: site.lon as number }));
			weather = points.length > 0 ? (await loadWeather(points)).weather : [];
		} catch (cause) {
			note = cause instanceof Error ? cause.message : 'Could not load Halo sites.';
			sites = [];
			weather = [];
		}
	}

	function weatherFor(site: MapSite): string {
		if (site.lat === null || site.lon === null) return '';
		const row = weather.find(
			(item) => Math.abs(item.lat - site.lat!) < 0.01 && Math.abs(item.lon - site.lon!) < 0.01
		);
		if (!row || row.temperature === null) return '';
		const wind = row.wind === null ? '' : ` · ${Math.round(row.wind)} mph`;
		return `${Math.round(row.temperature)}°F ${row.label}${wind}`.trim();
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
			const forecast = weatherFor(site);
			L.circleMarker([site.lat, site.lon], {
				radius: site.tone === 'ok' ? 7 : 10,
				color,
				fillColor: color,
				fillOpacity: 0.85
			})
				.bindTooltip(
					`${site.client}: ${site.summary}${forecast ? ` · ${forecast}` : ''}${site.address ? ` · ${site.address}` : ''}`
				)
				.addTo(current);
			points.push([site.lat, site.lon]);
		}
		if (points.length > 0)
			current.fitBounds(L.latLngBounds(points), { padding: [24, 24], maxZoom: 10 });
		current.invalidateSize();
	}
</script>

<section
	class="grid min-h-0 flex-1 gap-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,0.9fr)]"
	aria-label="Map"
>
	<div class="relative min-h-64">
		<div
			class="bg-card absolute inset-0 overflow-hidden border"
			{@attach (node) => {
				const cleanup = captureMap(node);
				drawMarkers(placed);
				return cleanup;
			}}
		></div>
		<div class="bg-card/90 absolute bottom-3 left-3 z-[500] border px-2 py-1 text-xs">
			<span class="text-red-400">Outage</span>
			·
			<span class="text-amber-300">Warning</span>
			·
			<span class="text-green-400">Clear</span>
		</div>
	</div>
	<div class="bg-card flex min-h-0 flex-col gap-3 overflow-hidden border p-3">
		<div class="flex items-baseline justify-between gap-3">
			<h2 class="font-semibold" style:font-size="{fit.fitted ? fit.titlePx : 20}px">Map</h2>
			<p class="text-muted-foreground text-xs">
				{offlineCount} offline · {incidentCount} incidents · {placed.length} mapped
			</p>
		</div>
		{#if note}
			<p class="text-muted-foreground text-sm">{note}</p>
		{/if}
		<div class="min-h-0 flex-1 overflow-auto">
			<h3 class="text-muted-foreground mb-1 text-xs tracking-wide uppercase">Outages</h3>
			<ul>
				{#each outages as row (row.client)}
					<li class="border-b py-2">
						<p class="font-medium" style:font-size="{fit.fitted ? fit.rowPx : 15}px">
							<span
								class={row.tone === 'critical'
									? 'text-red-400'
									: row.tone === 'warn'
										? 'text-amber-300'
										: ''}
							>
								{row.client}
							</span>
						</p>
						<p class="text-muted-foreground text-xs">
							{row.summary}{row.mapped ? '' : ' · not on the map'}
						</p>
					</li>
				{:else}
					<li class="text-sm">No client outages, warnings, overdue tickets, or incidents.</li>
				{/each}
			</ul>
			<h3 class="text-muted-foreground mt-3 mb-1 text-xs tracking-wide uppercase">Sites</h3>
			<ul>
				{#each markers as site (site.id)}
					<li class="border-b py-2">
						<p class="font-medium" style:font-size="{fit.fitted ? fit.rowPx : 15}px">
							{site.client}
						</p>
						<p class="text-muted-foreground text-xs">
							{site.name} · {site.summary}
							{#if weatherFor(site)}
								· {weatherFor(site)}
							{/if}
						</p>
					</li>
				{:else}
					<li class="text-sm">No Halo sites are on the map yet.</li>
				{/each}
			</ul>
		</div>
	</div>
</section>
