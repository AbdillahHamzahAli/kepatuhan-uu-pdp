<script lang="ts">
	import type { Jawaban, Pertanyaan } from '#lib/kb.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import * as RadioGroup from '#lib/components/ui/radio-group/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import PasalChip from './PasalChip.svelte';
	import { cn } from '#lib/utils.js';

	let {
		q,
		nilai,
		onubah,
		sorot = false
	}: { q: Pertanyaan; nilai: Jawaban | undefined; onubah: (v: Jawaban) => void; sorot?: boolean } = $props();

	const uid = $props.id();
	const v = $derived(nilai ?? null);

	// pilih: opsi dikelompokkan menurut kelas di label "teks  [Kelas]"
	const opsi = $derived(
		(q.opsi ?? []).map(([id, lbl]) => {
			const [teks, kelas] = lbl.split(/\s{2}\[(.*)\]$/);
			return { id, teks, kelas: kelas ?? null };
		})
	);
	const dipilih = $derived(new Set(Array.isArray(v) ? v : []));

	function toggle(id: string, on: boolean) {
		const s = new Set(dipilih);
		if (on) s.add(id);
		else s.delete(id);
		onubah((q.opsi ?? []).map(([o]) => o).filter((o) => s.has(o)));
	}

	// ya_tidak
	const nilaiYT = $derived(v === true ? 'ya' : v === false ? 'tidak' : 'x');

	// jam: "sudah" tanpa angka tetap dianggap belum diketahui, jadi modenya disimpan lokal
	let modeLokal = $state<string | null>(null);
	const modeJam = $derived(
		modeLokal ?? (v === null ? 'x' : String(v).toLowerCase() === 'belum' ? 'belum' : 'sudah')
	);
	let jamTeks = $state<number | string | null>('');
	let dikirim: Jawaban | undefined = undefined;
	$effect(() => {
		if (q.jenis === 'jam' && typeof v === 'number') jamTeks = v;
	});
	$effect(() => {
		// nilai berubah dari luar (profil contoh, urungkan): ikuti nilai itu
		if (v !== dikirim) modeLokal = null;
	});
	function ubahJam(mode: string) {
		modeLokal = mode;
		const teks = String(jamTeks ?? '');
		dikirim =
			mode === 'belum' ? 'belum' : mode === 'sudah' && teks !== '' && Number.isFinite(parseFloat(teks)) ? parseFloat(teks) : null;
		onubah(dikirim);
	}
</script>

<fieldset
	class={cn(
		'masuk relative space-y-4 rounded-3xl border-0 bg-card p-5 shadow-[0_1px_2px_oklch(0_0_0/4%),0_12px_28px_-18px_oklch(0.3_0.04_155/35%)] ring-1 ring-foreground/8 transition-all hover:-translate-y-0.5 hover:shadow-[0_1px_2px_oklch(0_0_0/4%),0_18px_36px_-18px_oklch(0.3_0.04_155/45%)] sm:p-6',
		q.peran === 'pemicu' && 'border-l-4 border-l-gold',
		sorot && 'ring-2 ring-primary'
	)}
	id="q-{q.id}"
>
	<legend class="sr-only">{q.teks}</legend>
	<div class="space-y-1">
		<p class="text-base leading-relaxed font-medium">
			{q.teks}
			{#each q.sumber.split(', ') as s (s)}<PasalChip label={s} class="ml-1" />{/each}
		</p>
		{#if q.konteks}<p class="text-xs text-muted-foreground">{q.konteks}</p>{/if}
		<p class="label-tiket inline-flex w-fit rounded-full bg-forest/10 px-2.5 py-1 text-forest dark:bg-forest/40 dark:text-cream">
			{q.peran === 'pemicu' ? 'Menentukan apakah kewajiban berlaku' : q.peran === 'data' ? 'Profil data' : 'Pemenuhan kewajiban'}
		</p>
	</div>

	{#if q.jenis === 'pilih'}
		<div class={cn('space-y-2', v === null && 'opacity-70')}>
			{#each opsi as o, j (o.id)}
				{#if o.kelas && o.kelas !== opsi[j - 1]?.kelas}
					<p class="pt-1 text-xs font-medium text-muted-foreground">{o.kelas}</p>
				{/if}
				<div class="flex items-start gap-2.5">
					<Checkbox id="{uid}-{j}" checked={dipilih.has(o.id)} onCheckedChange={(c) => toggle(o.id, c === true)} class="mt-0.5" />
					<Label for="{uid}-{j}" class="text-sm leading-snug font-normal">{o.teks}</Label>
				</div>
			{/each}
			<div class="flex items-start gap-2.5 border-t pt-2">
				<Checkbox id="{uid}-x" checked={v === null} onCheckedChange={(c) => onubah(c === true ? null : [])} class="mt-0.5" />
				<Label for="{uid}-x" class="text-sm font-normal text-muted-foreground">Belum diketahui</Label>
			</div>
		</div>
	{:else if q.jenis === 'ya_tidak'}
		<RadioGroup.Root
			value={nilaiYT}
			onValueChange={(x) => onubah(x === 'ya' ? true : x === 'tidak' ? false : null)}
			class="flex flex-wrap gap-2"
		>
			{#each [['ya', 'Ya'], ['tidak', 'Tidak'], ['x', 'Belum tahu']] as [val, teks] (val)}
				<div class="flex items-center gap-2 rounded-full border border-foreground/15 bg-background/60 py-1.5 pr-4 pl-2 transition-all hover:border-foreground/30 has-[[data-state=checked]]:border-transparent has-[[data-state=checked]]:bg-primary has-[[data-state=checked]]:text-primary-foreground has-[[data-state=checked]]:shadow-[0_6px_16px_-8px_var(--gold)]">
					<RadioGroup.Item value={val} id="{uid}-{val}" />
					<Label for="{uid}-{val}" class="font-normal">{teks}</Label>
				</div>
			{/each}
		</RadioGroup.Root>
	{:else}
		<div class="space-y-3">
			<RadioGroup.Root value={modeJam} onValueChange={(x) => ubahJam(x)} class="flex flex-wrap gap-2">
				{#each [['sudah', 'Sudah'], ['belum', 'Belum dilaksanakan'], ['x', 'Belum tahu']] as [val, teks] (val)}
					<div class="flex items-center gap-2 rounded-full border border-foreground/15 bg-background/60 py-1.5 pr-4 pl-2 transition-all hover:border-foreground/30 has-[[data-state=checked]]:border-transparent has-[[data-state=checked]]:bg-primary has-[[data-state=checked]]:text-primary-foreground has-[[data-state=checked]]:shadow-[0_6px_16px_-8px_var(--gold)]">
						<RadioGroup.Item value={val} id="{uid}-{val}" />
						<Label for="{uid}-{val}" class="font-normal">{teks}</Label>
					</div>
				{/each}
			</RadioGroup.Root>
			{#if modeJam === 'sudah'}
				<div class="flex flex-wrap items-center gap-2 text-sm">
					<Label for="{uid}-jam" class="font-normal">dalam</Label>
					<Input
						id="{uid}-jam"
						type="number"
						min="0"
						step="1"
						inputmode="decimal"
						class="h-8 w-24"
						value={jamTeks}
						oninput={(e) => {
							jamTeks = (e.currentTarget as HTMLInputElement).value;
							ubahJam('sudah');
						}}
					/>
					<span class="text-muted-foreground">jam (batas {q.batas} jam)</span>
				</div>
			{/if}
		</div>
	{/if}
</fieldset>
