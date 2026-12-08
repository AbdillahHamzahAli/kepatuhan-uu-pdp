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

	<Card.Root>
		<Card.Header>
			<Card.Description>
				Laporan kepatuhan UU 27/2022 · {penilaian.preset ?? 'Profil Anda'} · {tanggal}
			</Card.Description>
			<Card.Title class="text-2xl tracking-tight">{judul}</Card.Title>
			<p class="text-sm text-muted-foreground">
				{berlaku} dari {baris.length} kewajiban berlaku untuk profil ini.{nTP && nTD ? ` ${nTD} lainnya belum dapat ditentukan.` : ''}
			</p>
		</Card.Header>
		<Card.Content>
			<RingkasanStatus {baris} onpilih={lompat} />
		</Card.Content>
	</Card.Root>

	<HasilDetail {baris} F={penilaian.hasil.F} ontanya={(qid) => goto(`/penilaian?q=${encodeURIComponent(qid)}`)} />

	<p class="text-xs text-muted-foreground">
		Status ditentukan mesin inferensi forward chaining dengan logika tiga nilai. Setiap kesimpulan dapat ditelusuri ke pasal
		sumbernya. Laporan ini alat bantu self-assessment, bukan nasihat hukum.
	</p>
</div>
