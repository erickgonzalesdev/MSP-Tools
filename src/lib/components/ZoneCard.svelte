<script lang="ts">
  import type { ZoneState } from '$lib/types';
  import * as Card from '$lib/components/ui/card';

  let { title, zone }: { title: string; zone: ZoneState } = $props();
</script>

<Card.Root class="h-full">
  <Card.Header>
    <Card.Title>{title}</Card.Title>
    {#if zone.loading}
      <Card.Description>Loading…</Card.Description>
    {:else if zone.error}
      <Card.Description class="text-destructive">{zone.error}</Card.Description>
    {/if}
  </Card.Header>
  <Card.Content>
    {#if !zone.loading && !zone.error}
      <div class="grid grid-cols-2 gap-3">
        {#each zone.stats as stat}
          <div class="rounded-md border p-3">
            <div class="text-xs text-muted-foreground">{stat.label}</div>
            <div class="text-2xl font-semibold">{stat.value}</div>
          </div>
        {/each}
      </div>
    {/if}
  </Card.Content>
</Card.Root>
