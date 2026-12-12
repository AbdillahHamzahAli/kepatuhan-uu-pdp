<script lang="ts">
	import type { Snippet } from 'svelte';
	import KoinEmas from './KoinEmas.svelte';

	let {
		label,
		judul,
		sorot,
		children,
		aksi
	}: {
		/** teks pada tag kecil di atas judul */
		label: string;
		judul: string;
		/** bagian akhir judul yang diberi warna emas */
		sorot?: string;
		children?: Snippet;
		aksi?: Snippet;
	} = $props();
</script>

<section
	class="relative isolate overflow-hidden rounded-[2rem] bg-linear-to-br from-forest to-forest-deep text-cream shadow-[0_24px_48px_-24px_oklch(0.3_0.05_158/60%)] print:bg-none print:text-foreground print:shadow-none"
>
	<div class="tekstur-garis absolute inset-0 -z-20 print:hidden"></div>
	<div class="absolute top-1/2 -right-6 -z-10 size-56 -translate-y-1/2 opacity-60 sm:right-0 sm:size-72 sm:opacity-100 lg:right-8">
		<KoinEmas class="size-full" />
	</div>
	<div class="flex min-h-44 flex-col justify-center gap-4 p-6 sm:p-9 sm:pr-80">
		<span class="inline-flex w-fit items-center gap-2 rounded-full bg-ink/80 py-1 pr-3 pl-1 text-[11px] font-medium tracking-wide uppercase">
			<span class="rounded-full bg-gold px-2 py-0.5 text-ink">UU PDP</span>
			{label}
		</span>
		<h1 class="max-w-2xl text-3xl leading-tight font-semibold text-balance sm:text-4xl">
			{judul}{#if sorot}{judul ? ' ' : ''}<span class="text-gold">{sorot}</span>{/if}
		</h1>
		{#if children}
			<div class="max-w-2xl text-sm leading-relaxed text-cream/75 print:text-muted-foreground">{@render children()}</div>
		{/if}
		{#if aksi}
			<div class="flex flex-wrap items-center gap-2 pt-1">{@render aksi()}</div>
		{/if}
	</div>
</section>
