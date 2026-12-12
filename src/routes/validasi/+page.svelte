<script lang="ts">
	import { KB, type Status } from '#lib/kb.js';
	import { INDEX_KEWAJIBAN, STATUS_URUT, nilaiKepatuhan } from '#lib/engine.js';
	import { NAMA_STATUS } from '#lib/status.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import PasalChip from '#lib/components/app/PasalChip.svelte';
	import StatusBadge from '#lib/components/app/StatusBadge.svelte';
	import Check from '@lucide/svelte/icons/check';
	import X from '@lucide/svelte/icons/x';
	import Hero from '#lib/components/app/Hero.svelte';

	const uji = KB.test.map((t) => ({
		...t,
		js: nilaiKepatuhan(t.profil).baris.find((b) => b.id === t.kewajiban)!.status
	}));
	const lulus = uji.filter((t) => t.js === t.diharapkan && t.js === t.aktual_python).length;

	const startup = KB.startup.map((s) => {
		const b = nilaiKepatuhan(s.profil).baris;
		return {
			nama: s.nama,
			per: Object.fromEntries(STATUS_URUT.map((st) => [st, b.filter((x) => x.status === st).length])) as Record<Status, number>,
			sama: b.filter((x) => x.status === s.hasil_python[x.id]).length,
			total: b.length
		};
	});

	const BATASAN = [
		['Bukan nasihat hukum.', 'Sistem ini alat bantu self-assessment awal.'],
		['Validasi terbatas.', 'Test cases disusun oleh tim yang sama dengan penyusun aturan dan belum diperiksa ahli hukum.'],
		[
			'Ruang lingkup.',
			'Yang dinilai hanya kewajiban Pengendali Data Pribadi yang dikenai sanksi administratif menurut Pasal 57 ayat (1). Kewajiban Prosesor, hak Subjek Data Pribadi, larangan, dan ketentuan pidana tersimpan sebagai fakta domain, tetapi tidak dinilai.'
		],
		[
			'Templat logika sederhana.',
			'Aturan dibangkitkan dari pola kalimat. Pemenuhan yang tidak punya daftar elemen atau kelas ditanyakan lewat ya/tidak, jadi hasilnya bergantung pada kejujuran jawaban.'
		],
		[
			'Tafsir setelah UU terbit.',
			'Penghubung "dan" di Pasal 53 ayat (1) huruf b dibaca "dan/atau" sesuai Putusan MK Nomor 151/PUU-XXII/2024. Status DIALIHKAN pada Pasal 56 adalah tafsir atas frasa "dalam hal ... tidak terpenuhi".'
		],
		['Versi regulasi.', 'Sistem mengacu pada UU 27/2022. PP 33/2026 diproses di Fase 1, tetapi belum dipakai untuk membangkitkan aturan.']
	];
</script>

{#snippet tanda(ok: boolean)}
	{#if ok}<Check class="size-4 text-st-pa" aria-label="lulus" />{:else}<X class="size-4 text-st-tp" aria-label="gagal" />{/if}
{/snippet}

<svelte:head><title>Validasi · Cek Kepatuhan UU PDP</title></svelte:head>

<div class="space-y-8">
	<Hero label="Pengujian" judul="" sorot="Validasi">
		Test cases Fase 4 dijalankan ulang di browser dengan mesin inferensi TypeScript, lalu dibandingkan dengan status yang diharapkan
		dan hasil Python di notebook.
	</Hero>

	<div class="grid gap-3 sm:grid-cols-2">
		<Card.Root class="gap-1 py-4">
			<Card.Content class="px-4">
				<p class="text-2xl font-semibold tabular-nums">{lulus}/{uji.length}</p>
				<p class="text-xs text-muted-foreground">test case lulus (browser = diharapkan = Python)</p>
			</Card.Content>
		</Card.Root>
		<Card.Root class="gap-1 py-4">
			<Card.Content class="px-4">
				<p class="text-2xl font-semibold tabular-nums">
					{startup.reduce((a, s) => a + s.sama, 0)}/{startup.reduce((a, s) => a + s.total, 0)}
				</p>
				<p class="text-xs text-muted-foreground">status profil startup contoh sama dengan Python</p>
			</Card.Content>
		</Card.Root>
	</div>

	<Tabs.Root value="test">
		<Tabs.List>
			<Tabs.Trigger value="test">Test cases</Tabs.Trigger>
			<Tabs.Trigger value="startup">Profil contoh</Tabs.Trigger>
		</Tabs.List>

		<Tabs.Content value="test" class="pt-3">
			<div class="overflow-hidden rounded-3xl border bg-card">
				<Table.Root>
					<Table.Header>
						<Table.Row>
							<Table.Head>ID</Table.Head>
							<Table.Head>Skenario</Table.Head>
							<Table.Head>Kewajiban</Table.Head>
							<Table.Head>Diharapkan</Table.Head>
							<Table.Head>Browser</Table.Head>
							<Table.Head>Python</Table.Head>
							<Table.Head class="w-10"></Table.Head>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each uji as t (t.id)}
							<Table.Row>
								<Table.Cell class="font-mono text-xs">{t.id}</Table.Cell>
								<Table.Cell class="min-w-56 whitespace-normal">{t.deskripsi}</Table.Cell>
								<Table.Cell><PasalChip label={INDEX_KEWAJIBAN[t.kewajiban].pasal} /></Table.Cell>
								<Table.Cell><StatusBadge status={t.diharapkan} /></Table.Cell>
								<Table.Cell><StatusBadge status={t.js} /></Table.Cell>
								<Table.Cell><StatusBadge status={t.aktual_python} /></Table.Cell>
								<Table.Cell>{@render tanda(t.js === t.diharapkan && t.js === t.aktual_python)}</Table.Cell>
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
			</div>
		</Tabs.Content>

		<Tabs.Content value="startup" class="pt-3">
			<div class="overflow-hidden rounded-3xl border bg-card">
				<Table.Root>
					<Table.Header>
						<Table.Row>
							<Table.Head>Startup contoh (fiktif)</Table.Head>
							{#each STATUS_URUT as s (s)}<Table.Head class="text-right">{NAMA_STATUS[s]}</Table.Head>{/each}
							<Table.Head class="text-right">Sama dengan Python</Table.Head>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{#each startup as s (s.nama)}
							<Table.Row>
								<Table.Cell class="font-medium">{s.nama}</Table.Cell>
								{#each STATUS_URUT as st (st)}<Table.Cell class="text-right tabular-nums">{s.per[st]}</Table.Cell>{/each}
								<Table.Cell class="text-right tabular-nums {s.sama === s.total ? 'text-st-pa' : 'text-st-tp'}">{s.sama}/{s.total}</Table.Cell>
							</Table.Row>
						{/each}
					</Table.Body>
				</Table.Root>
			</div>
		</Tabs.Content>
	</Tabs.Root>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Batasan sistem</h2>
		<ul class="max-w-3xl space-y-2 text-sm">
			{#each BATASAN as [j, t] (j)}
				<li><b>{j}</b> <span class="text-muted-foreground">{t}</span></li>
			{/each}
		</ul>
	</section>
</div>
