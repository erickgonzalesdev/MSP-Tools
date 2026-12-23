<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { dashboard } from '$lib/stores/dashboard.svelte';
	import SchedulePanel from './SchedulePanel.svelte';

	let closedToday = $state(dashboard.doc.feeds.closedToday);
	let reviews = $state(dashboard.doc.feeds.reviews);
	let rotationEnabled = $state(dashboard.doc.rotation.enabled);
	let rotationSeconds = $state(String(dashboard.doc.rotation.seconds));
	let yamlDraft = $state(dashboard.yamlText);
	let panel: HTMLDivElement | null = null;

	function capturePanel(node: HTMLDivElement) {
		panel = node;
		return () => {
			if (panel === node) panel = null;
		};
	}

	function revealError() {
		if (dashboard.configError) panel?.scrollTo({ top: 0 });
	}

	async function onLogo(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		await dashboard.setLogo(input.files?.[0] ?? null);
		input.value = '';
	}

	function saveScreens() {
		dashboard.setRotation({
			enabled: rotationEnabled,
			seconds: Number(rotationSeconds)
		});
		dashboard.setFeeds({ closedToday: closedToday.trim(), reviews: reviews.trim() });
		revealError();
	}

	async function saveYaml() {
		await dashboard.saveYaml(yamlDraft);
		if (!dashboard.configError) {
			yamlDraft = dashboard.yamlText;
			closedToday = dashboard.doc.feeds.closedToday;
			reviews = dashboard.doc.feeds.reviews;
			rotationEnabled = dashboard.doc.rotation.enabled;
			rotationSeconds = String(dashboard.doc.rotation.seconds);
		}
		revealError();
	}
</script>

<div
	{@attach capturePanel}
	class="bg-card flex max-h-[50vh] flex-col gap-4 overflow-auto border p-4"
>
	{#if dashboard.configError}
		<p class="text-destructive text-sm">{dashboard.configError}</p>
	{/if}
	<section class="flex flex-col gap-3">
		<h2 class="font-medium">Branding</h2>
		<div class="flex flex-wrap items-end gap-4">
			<label class="flex flex-col gap-1 text-sm">
				<span class="text-muted-foreground">Background</span>
				<input
					type="color"
					class="h-9 w-16 cursor-pointer border bg-transparent"
					value={dashboard.doc.branding.background ?? '#0a0a0a'}
					oninput={(event) =>
						dashboard.setBranding({ background: (event.currentTarget as HTMLInputElement).value })}
				/>
			</label>
			<label class="flex flex-col gap-1 text-sm">
				<span class="text-muted-foreground">Tiles</span>
				<input
					type="color"
					class="h-9 w-16 cursor-pointer border bg-transparent"
					value={dashboard.doc.branding.card ?? '#171717'}
					oninput={(event) =>
						dashboard.setBranding({ card: (event.currentTarget as HTMLInputElement).value })}
				/>
			</label>
			<label class="flex flex-col gap-1 text-sm">
				<span class="text-muted-foreground">Accent</span>
				<input
					type="color"
					class="h-9 w-16 cursor-pointer border bg-transparent"
					value={dashboard.doc.branding.accent ?? '#e5e5e5'}
					oninput={(event) =>
						dashboard.setBranding({ accent: (event.currentTarget as HTMLInputElement).value })}
				/>
			</label>
			<label class="flex min-w-56 flex-1 flex-col gap-1 text-sm">
				<span class="text-muted-foreground">Logo</span>
				<Input type="file" accept="image/*" onchange={onLogo} />
			</label>
			<div class="flex flex-col gap-1 text-sm">
				<span class="text-muted-foreground">Logo placement</span>
				<div class="flex flex-wrap gap-2">
					<Button
						size="sm"
						variant={dashboard.doc.branding.logoPlacement === 'start' ? 'default' : 'outline'}
						onclick={() => dashboard.setBranding({ logoPlacement: 'start' })}
					>
						Beside title
					</Button>
					<Button
						size="sm"
						variant={dashboard.doc.branding.logoPlacement === 'center' ? 'default' : 'outline'}
						onclick={() => dashboard.setBranding({ logoPlacement: 'center' })}
					>
						Middle top
					</Button>
				</div>
			</div>
		</div>
		{#if dashboard.logoError}
			<p class="text-destructive text-sm">{dashboard.logoError}</p>
		{/if}
		<Button size="sm" variant="outline" onclick={() => void dashboard.setLogo(null)}
			>Clear logo</Button
		>
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="font-medium">Schedule</h2>
		{#key dashboard.yamlText}
			<SchedulePanel />
		{/key}
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="font-medium">Screens and feeds</h2>
		<label class="flex items-center gap-2 text-sm">
			<input type="checkbox" bind:checked={rotationEnabled} />
			Rotate between Main and Misc
		</label>
		<label class="flex max-w-xs flex-col gap-1 text-sm">
			<span class="text-muted-foreground">Rotation seconds</span>
			<Input type="number" min="1" bind:value={rotationSeconds} />
		</label>
		<label class="flex flex-col gap-1 text-sm">
			<span class="text-muted-foreground">Closed-today feed URL</span>
			<Input bind:value={closedToday} placeholder="https://halopsa.example/closed-today" />
		</label>
		<label class="flex flex-col gap-1 text-sm">
			<span class="text-muted-foreground">Reviews feed URL</span>
			<Input bind:value={reviews} placeholder="https://reviews.example/reviews" />
		</label>
		<Button size="sm" onclick={saveScreens}>Save screens and feeds</Button>
	</section>

	<section class="flex flex-col gap-3">
		<h2 class="font-medium">YAML</h2>
		<textarea
			class="border-input bg-background min-h-48 w-full border p-2 font-mono text-xs"
			bind:value={yamlDraft}
		></textarea>
		<Button size="sm" onclick={() => void saveYaml()}>Save YAML</Button>
	</section>
</div>
