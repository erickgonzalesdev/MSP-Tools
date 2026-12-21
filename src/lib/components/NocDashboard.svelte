<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { noc } from '$lib/stores/noc.svelte';
  import ZoneCard from './ZoneCard.svelte';

  onMount(() => noc.start());
  onDestroy(() => noc.stop());
</script>

<div class="flex min-h-screen flex-col gap-4 p-4">
  <header class="flex items-center justify-between">
    <h1 class="text-2xl font-semibold tracking-tight">Altec Network Operations Center</h1>
    <div class="text-sm text-muted-foreground">Polling every 60s</div>
  </header>

  <div class="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
    <ZoneCard title="Network" zone={noc.network} />
    <ZoneCard title="Tickets & SLA" zone={noc.tickets} />
    <ZoneCard title="Security" zone={noc.security} />
    <ZoneCard title="Business" zone={noc.business} />
  </div>
</div>
