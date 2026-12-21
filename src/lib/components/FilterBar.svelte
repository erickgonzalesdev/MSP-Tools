<script lang="ts">
	let {
		clients,
		statuses,
		clientFilter,
		statusFilter,
		onClient,
		onStatus
	}: {
		clients: string[];
		statuses: string[];
		clientFilter: string | null;
		statusFilter: string | null;
		onClient: (client: string | null) => void;
		onStatus: (status: string | null) => void;
	} = $props();

	const selectClass =
		'border-input bg-background text-foreground h-9 min-w-48 border px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]';
</script>

<div class="flex flex-wrap items-end gap-3">
	<label class="flex flex-col gap-1 text-sm">
		<span class="text-muted-foreground">Client</span>
		<select
			class={selectClass}
			value={clientFilter ?? ''}
			onchange={(event) => {
				const value = (event.currentTarget as HTMLSelectElement).value;
				onClient(value === '' ? null : value);
			}}
		>
			<option value="">All clients</option>
			{#each clients as client (client)}
				<option value={client}>{client}</option>
			{/each}
		</select>
	</label>
	<label class="flex flex-col gap-1 text-sm">
		<span class="text-muted-foreground">Status</span>
		<select
			class={selectClass}
			value={statusFilter ?? ''}
			onchange={(event) => {
				const value = (event.currentTarget as HTMLSelectElement).value;
				onStatus(value === '' ? null : value);
			}}
		>
			<option value="">All statuses</option>
			{#each statuses as status (status)}
				<option value={status}>{status}</option>
			{/each}
		</select>
	</label>
</div>
