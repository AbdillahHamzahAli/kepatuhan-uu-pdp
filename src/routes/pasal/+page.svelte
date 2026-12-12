<script lang="ts">
	import { KB } from '#lib/kb.js';
	import { teksLengkap } from '#lib/pasal.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Accordion from '#lib/components/ui/accordion/index.js';
	import UnitPasal from '#lib/components/app/UnitPasal.svelte';
	import Search from '@lucide/svelte/icons/search';
	import { cn } from '#lib/utils.js';
	import Hero from '#lib/components/app/Hero.svelte';

	let cari = $state('');
	let kategori = $state<string | null>(null);
	let batas = $state(40);

	const KATEGORI = Object.entries(
		KB.unit.flatMap((u) => u.kategori).reduce<Record<string, number>>((a, k) => ((a[k] = (a[k] ?? 0) + 1), a), {})
	).sort((a, b) => b[1] - a[1]);

	const cocok = $derived.by(() => {
		const q = cari.trim().toLowerCase();
		return KB.unit.filter(
			(u) => (!kategori || u.kategori.includes(kategori)) && (!q || (u.label + ' ' + teksLengkap(u)).toLowerCase().includes(q))
		);
	});
	$effect(() => {
		cari;
		kategori;
		batas = 40;
	});
</script>

<svelte:head><title>Pasal · Cek Kepatuhan UU PDP</title></svelte:head>

<div class="space-y-6">
	<Hero label="Sumber hukum" judul="Teks" sorot="UU 27/2022" />

	<Accordion.Root type="single" class="rounded-3xl border bg-card px-5">
		<Accordion.Item value="definisi" class="border-b-0">
			<Accordion.Trigger>Definisi istilah dari Pasal 1 ({KB.definisi.length})</Accordion.Trigger>
			<Accordion.Content>
				<dl class="grid gap-3 sm:grid-cols-2">
					{#each KB.definisi as d (d.istilah)}
						<div>
							<dt class="text-sm font-medium">{d.istilah}{d.singkatan ? ` (${d.singkatan})` : ''}</dt>
							<dd class="text-sm text-muted-foreground">{d.definisi}</dd>
						</div>
					{/each}
				</dl>
			</Accordion.Content>
		</Accordion.Item>
	</Accordion.Root>

	<div class="space-y-3">
		<div class="relative max-w-xl">
			<Search class="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
			<Input bind:value={cari} type="search" placeholder="Cari kata, misalnya persetujuan, anak, paling lambat" class="pl-8" />
		</div>
		<div class="flex flex-wrap gap-1.5">
			{#each KATEGORI as [k, n] (k)}
				<button
					type="button"
					aria-pressed={kategori === k}
					onclick={() => (kategori = kategori === k ? null : k)}
					class={cn(
						'rounded-full border px-3 py-1 text-xs lowercase transition-colors hover:bg-muted',
						kategori === k && 'border-primary bg-primary text-primary-foreground hover:bg-primary/90'
					)}>{k} <span class="opacity-60">{n}</span></button
				>
			{/each}
		</div>
		<p class="text-xs text-muted-foreground" role="status">{cocok.length} dari {KB.unit.length} unit</p>
	</div>

	<div class="space-y-3">
		{#each cocok.slice(0, batas) as u (u.id)}
			<Card.Root class="py-4">
				<Card.Content class="px-4"><UnitPasal unit={u} {cari} /></Card.Content>
			</Card.Root>
		{:else}
			<p class="text-sm text-muted-foreground">Tidak ada unit yang cocok. Coba kata lain atau hapus filter kategori.</p>
		{/each}
		{#if cocok.length > batas}
			<button class="w-full rounded-full border-2 border-dashed border-foreground/15 py-3 text-sm text-muted-foreground hover:bg-muted" onclick={() => (batas += 40)}>
				Tampilkan {Math.min(40, cocok.length - batas)} unit berikutnya
			</button>
		{/if}
	</div>
</div>
