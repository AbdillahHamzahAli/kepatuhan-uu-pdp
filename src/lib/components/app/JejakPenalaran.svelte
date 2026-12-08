<script lang="ts">
	import type { Jejak } from '#lib/engine.js';
	import PasalChip from './PasalChip.svelte';
	import Self from './JejakPenalaran.svelte';

	let { nodes }: { nodes: Jejak[] } = $props();
</script>

{#if nodes.length}
	<ul class="space-y-1.5 border-l border-border pl-3 text-sm">
		{#each nodes as n, i (i)}
			{#if n.input}
				<li class="text-muted-foreground">↳ jawaban: {n.label}</li>
			{:else}
				<li class="space-y-1">
					<div class="flex flex-wrap items-baseline gap-1.5">
						<span class="font-medium">{n.label}</span>
						{#each n.pasal ?? [] as p (p)}<PasalChip label={p} />{/each}
					</div>
					{#if n.keterangan}<p class="text-xs text-muted-foreground">{n.keterangan}</p>{/if}
					<Self nodes={n.anak ?? []} />
				</li>
			{/if}
		{/each}
	</ul>
{/if}
