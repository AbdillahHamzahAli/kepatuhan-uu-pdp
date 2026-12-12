<script lang="ts">
	import type { Saran } from '#lib/saran.js';
	import { INDEX_FORM } from '#lib/engine.js';
	import PasalChip from './PasalChip.svelte';
	import Lightbulb from '@lucide/svelte/icons/lightbulb';
	import Clock from '@lucide/svelte/icons/clock';
	import GitBranch from '@lucide/svelte/icons/git-branch';
	import Link from '@lucide/svelte/icons/link';
	import Scale from '@lucide/svelte/icons/scale';
	import PencilLine from '@lucide/svelte/icons/pencil-line';

	let { saran, ontanya }: { saran: Saran; ontanya?: (qid: string) => void } = $props();
</script>

<div class="space-y-3 rounded-2xl border border-gold/40 bg-gold/8 p-4 text-sm">
	<p class="flex items-center gap-2 font-semibold">
		<Lightbulb class="size-4 text-gold" /> Saran tindak lanjut
	</p>

	<div class="space-y-1.5">
		<p>Agar memenuhi <PasalChip label={saran.pasal} />, Pengendali Data Pribadi perlu menjalankan ketentuan berikut:</p>
		<blockquote class="border-l-2 border-gold pl-3 text-muted-foreground italic">{saran.teks}</blockquote>
	</div>

	{#each saran.kurang as k, i (i)}
		<div class="space-y-1.5">
			<p class="font-medium">
				{k.jenis === 'semua' ? 'Lengkapi butir yang belum terpenuhi:' : 'Penuhi minimal salah satu dari butir berikut:'}
			</p>
			<ul class="space-y-1">
				{#each k.butir as b, j (j)}
					<li class="flex gap-2">
						<span class="mt-0.5 shrink-0 text-st-tp">{k.jenis === 'semua' ? '✗' : '○'}</span>
						<span>{b.label}{#if b.id}{' '}<PasalChip id={b.id} />{/if}</span>
					</li>
				{/each}
			</ul>
		</div>
	{/each}

	{#if saran.syarat}
		<p class="text-xs text-muted-foreground">Syarat pemenuhan menurut basis pengetahuan: {saran.syarat}</p>
	{/if}

	{#if saran.batasJam}
		<p class="flex items-start gap-2">
			<Clock class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
			<span>Batas waktu pelaksanaan: paling lambat <b>{saran.batasJam} jam</b> sesuai <PasalChip label={saran.pasal} />.</span>
		</p>
	{/if}

	{#if saran.pengganti.length}
		<div class="space-y-1.5">
			<p class="flex items-start gap-2">
				<GitBranch class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
				<span>Bila ketentuan ini tidak dapat dipenuhi, undang-undang menyediakan kewajiban pengganti:</span>
			</p>
			{#each saran.pengganti as p (p.id)}
				<p class="ml-6 text-muted-foreground"><PasalChip label={p.pasal} /> {p.teks}</p>
			{/each}
		</div>
	{/if}

	{#if saran.rujukan.length}
		<p class="flex flex-wrap items-center gap-1.5">
			<Link class="size-4 text-muted-foreground" /> Baca juga pasal yang dirujuk ketentuan ini:
			{#each saran.rujukan as r (r)}<PasalChip id={r} />{/each}
		</p>
	{/if}

	{#if saran.sanksi}
		<p class="flex items-start gap-2">
			<Scale class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
			<span>
				Bila tidak dipenuhi, dapat dikenai sanksi administratif menurut
				{#each saran.sanksi.sumber as s (s)}<PasalChip label={s} />{/each}: {saran.sanksi.bentuk.join('; ')}.
			</span>
		</p>
	{/if}

	{#if ontanya && saran.pertanyaan.some((q) => INDEX_FORM[q])}
		<div class="space-y-1 border-t border-gold/30 pt-3">
			<p class="flex items-center gap-2 text-xs text-muted-foreground">
				<PencilLine class="size-3.5" /> Sudah dijalankan? Perbarui jawaban kuesioner:
			</p>
			{#each saran.pertanyaan.filter((q) => INDEX_FORM[q]) as q (q)}
				<button
					type="button"
					class="block text-left text-sm underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-foreground"
					onclick={() => ontanya(q)}>{INDEX_FORM[q].teks}</button
				>
			{/each}
		</div>
	{/if}
</div>
