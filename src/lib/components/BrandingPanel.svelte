<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { dashboard } from '$lib/stores/dashboard.svelte';

	async function onLogo(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		await dashboard.setLogo(input.files?.[0] ?? null);
		input.value = '';
	}

	async function onImport(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;
		dashboard.importJson(await file.text());
		input.value = '';
	}

	function exportBoard() {
		const blob = new Blob([dashboard.exportJson()], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = 'altec-noc-dashboard.json';
		link.click();
		URL.revokeObjectURL(url);
	}
</script>

<div class="bg-card flex flex-col gap-4 border p-4">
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
	{#if dashboard.importError}
		<p class="text-destructive text-sm">{dashboard.importError}</p>
	{/if}

	<div class="flex flex-wrap gap-2">
		<Button size="sm" variant="outline" onclick={() => dashboard.setLogo(null)}>Clear logo</Button>
		<Button size="sm" variant="outline" onclick={exportBoard}>Export JSON</Button>
		<label class="inline-flex">
			<span class="sr-only">Import JSON</span>
			<input
				class="border-input bg-background h-8 cursor-pointer border px-3 text-sm"
				type="file"
				accept="application/json"
				onchange={onImport}
			/>
		</label>
	</div>
</div>
