<script lang="ts">
	import { Button } from '$lib/components/ui/button';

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
</script>

<div class="flex max-h-36 flex-col gap-2 overflow-auto pr-1">
	<div class="flex flex-wrap gap-2">
		<Button
			size="sm"
			variant={clientFilter === null ? 'default' : 'outline'}
			onclick={() => onClient(null)}>All clients</Button
		>
		{#each clients as client (client)}
			<Button
				size="sm"
				variant={clientFilter === client ? 'default' : 'outline'}
				onclick={() => onClient(clientFilter === client ? null : client)}>{client}</Button
			>
		{/each}
	</div>
	<div class="flex flex-wrap gap-2">
		<Button
			size="sm"
			variant={statusFilter === null ? 'secondary' : 'outline'}
			onclick={() => onStatus(null)}>All statuses</Button
		>
		{#each statuses as status (status)}
			<Button
				size="sm"
				variant={statusFilter === status ? 'secondary' : 'outline'}
				onclick={() => onStatus(statusFilter === status ? null : status)}>{status}</Button
			>
		{/each}
	</div>
</div>
