<script lang="ts">
	import type { Unit } from '#lib/kb.js';
	import { DIRUJUK, UNIT, labelId } from '#lib/pasal.js';
	import { pasalDialog } from '#lib/state/pasal.svelte.js';
	import { Badge } from '#lib/components/ui/badge/index.js';

	let { unit, huruf, cari = '' }: { unit: Unit; huruf?: string; cari?: string } = $props();

	const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
	function sorot(teks: string) {
		const e = esc(teks);
		const q = cari.trim();
		if (!q) return e;
		const pola = new RegExp(esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
		return e.replace(pola, (m) => `<mark class="rounded-sm bg-yellow-200 px-0.5 text-foreground dark:bg-yellow-500/40">${m}</mark>`);
	}
	const dirujuk = $derived([...(DIRUJUK[unit.id] ?? [])]);
</script>

<article class="space-y-2">
	<div class="flex flex-wrap items-center gap-1.5">
		<h3 class="mr-1 font-semibold">{unit.label}</h3>
		{#if unit.bab}<Badge variant="outline">BAB {unit.bab}</Badge>{/if}
		{#each unit.kategori as k (k)}<Badge variant="secondary" class="lowercase">{k}</Badge>{/each}
	</div>
	<p class="text-sm leading-relaxed">{@html sorot(unit.teks)}</p>
	{#if unit.butir.length}
		<ol class="space-y-1 pl-1 text-sm leading-relaxed">
			{#each unit.butir as b (b.huruf)}
				<li class="flex gap-2 rounded-md px-1.5 py-0.5 {b.huruf === huruf ? 'bg-yellow-100 dark:bg-yellow-500/20' : ''}">
					<span class="w-4 shrink-0 text-muted-foreground">{b.huruf}.</span><span>{@html sorot(b.teks)}</span>
				</li>
			{/each}
		</ol>
	{/if}
	{#if unit.rujukan.length || dirujuk.length}
		<div class="space-y-1 text-xs text-muted-foreground">
			{#if unit.rujukan.length}
				<p class="flex flex-wrap items-center gap-1">
					Merujuk:
					{#each unit.rujukan as r, i (r)}
						{#if i}<span>·</span>{/if}
						<button class="underline-offset-2 hover:text-foreground hover:underline" onclick={() => pasalDialog.tampilkanId(r)}>{labelId(r)}</button>
					{/each}
				</p>
			{/if}
			{#if dirujuk.length}
				<p class="flex flex-wrap items-center gap-1">
					Dirujuk oleh:
					{#each dirujuk as r, i (r)}
						{#if i}<span>·</span>{/if}
						<button class="underline-offset-2 hover:text-foreground hover:underline" onclick={() => pasalDialog.tampilkanId(r)}>{UNIT[r].label}</button>
					{/each}
				</p>
			{/if}
		</div>
	{/if}
</article>
