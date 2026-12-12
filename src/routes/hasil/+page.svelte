<script lang="ts">
	import { goto } from '$app/navigation';
	import { hitungPerStatus } from '#lib/engine.js';
	import { penilaian } from '#lib/state/penilaian.svelte.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import RingkasanStatus from '#lib/components/app/RingkasanStatus.svelte';
	import HasilDetail from '#lib/components/app/HasilDetail.svelte';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import Printer from '@lucide/svelte/icons/printer';

	const baris = $derived(penilaian.hasil.baris);
	const per = $derived(hitungPerStatus(baris));
	const nTP = $derived(per['TIDAK PATUH'].length);
	const nTD = $derived(per['TIDAK DAPAT DITENTUKAN'].length);
	const berlaku = $derived(baris.length - per['TIDAK BERLAKU'].length);
	const judul = $derived(
		nTP
			? `${nTP} kewajiban belum dipenuhi`
			: nTD
				? `${nTD} kewajiban belum dapat ditentukan`
				: 'Semua kewajiban yang berlaku sudah dipenuhi'
	);
	const nPA = $derived(per['PATUH'].length);
	const statusTiket = $derived(nTP ? 'Perlu tindakan' : nTD ? 'Belum lengkap' : 'Patuh');
	// pola batang "barcode" dekoratif, tetap sama setiap render
	const BATANG = Array.from({ length: 34 }, (_, i) => 1 + ((i * 7 + (i % 3) * 5) % 4));
	const tanggal = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

	function lompat(id: string) {
		document.getElementById('r-' + id.replace(/[^A-Za-z0-9]/g, '-'))?.scrollIntoView({ behavior: 'smooth', block: 'center' });
	}
</script>

<svelte:head><title>Hasil penilaian · Cek Kepatuhan UU PDP</title></svelte:head>

<div class="mx-auto max-w-3xl space-y-6">
	<div class="no-print flex flex-wrap items-center justify-between gap-2">
		<Button variant="ghost" size="sm" href="/penilaian"><ChevronLeft /> Kembali ke kuesioner</Button>
		<Button variant="outline" size="sm" onclick={() => window.print()}><Printer /> Cetak / simpan PDF</Button>
	</div>

	<!-- tiket ringkasan: badan krem + stub emas, dipisah garis perforasi -->
	<div
		class="masuk grid overflow-hidden rounded-3xl shadow-[0_24px_48px_-28px_oklch(0.3_0.05_158/55%)] ring-1 ring-foreground/8 sm:grid-cols-[minmax(0,1fr)_200px]"
	>
		<Card.Root class="gap-5 rounded-none shadow-none ring-0">
			<Card.Header class="gap-3">
				<span class="label-tiket w-fit rounded-full bg-forest px-2.5 py-1 text-cream">Laporan kepatuhan</span>
				<Card.Description>UU 27/2022 · {penilaian.preset ?? 'Profil Anda'} · {tanggal}</Card.Description>
				<Card.Title class="text-3xl leading-tight font-semibold text-balance">{judul}</Card.Title>
				<p class="text-sm text-muted-foreground">
					{berlaku} dari {baris.length} kewajiban berlaku untuk profil ini.{nTP && nTD ? ` ${nTD} lainnya belum dapat ditentukan.` : ''}
				</p>
			</Card.Header>
			<Card.Content>
				<RingkasanStatus {baris} onpilih={lompat} />
			</Card.Content>
		</Card.Root>
		<div
			class="relative flex flex-col justify-between gap-6 border-t-2 border-dashed border-ink/25 bg-gold p-6 text-ink sm:border-t-0 sm:border-l-2"
		>
			<span class="absolute -top-3 -left-3 hidden size-6 rounded-full bg-background sm:block"></span>
			<span class="absolute -bottom-3 -left-3 hidden size-6 rounded-full bg-background sm:block"></span>
			<div>
				<p class="text-5xl font-semibold tabular-nums">{nPA}/{berlaku}</p>
				<p class="label-tiket mt-1 opacity-70">Kewajiban patuh</p>
				<div class="mt-3 flex gap-1" aria-hidden="true">
					{#each Array.from({ length: 6 }) as _, i (i)}
						<span class={['h-1 flex-1 rounded-full', berlaku && i < Math.round((nPA / berlaku) * 6) ? 'bg-ink' : 'bg-ink/20']}></span>
					{/each}
				</div>
			</div>
			<div class="space-y-3">
				<div class="border-t border-dashed border-ink/30 pt-3">
					<p class="label-tiket opacity-70">Status</p>
					<p class="text-lg font-semibold">{statusTiket}</p>
				</div>
				<div class="flex h-10 items-stretch gap-[2px]" aria-hidden="true">
					{#each BATANG as w, i (i)}<span class="bg-ink" style="width:{w}px"></span>{/each}
				</div>
				<p class="text-[9px] tracking-widest opacity-70">UU-PDP · 27/2022</p>
			</div>
		</div>
	</div>

	<HasilDetail {baris} F={penilaian.hasil.F} ontanya={(qid) => goto(`/penilaian?q=${encodeURIComponent(qid)}`)} />

	<p class="text-xs text-muted-foreground">
		Status ditentukan mesin inferensi forward chaining dengan logika tiga nilai. Setiap kesimpulan dapat ditelusuri ke pasal
		sumbernya. Laporan ini alat bantu self-assessment, bukan nasihat hukum.
	</p>
</div>
