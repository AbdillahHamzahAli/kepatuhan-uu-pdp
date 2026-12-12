<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { tick } from 'svelte';
	import { STATUS_URUT } from '#lib/engine.js';
	import type { Status } from '#lib/kb.js';
	import { LANGKAH, LANGKAH_PERTANYAAN, pertanyaanTampil } from '#lib/kuesioner.js';
	import { penilaian, PRESET } from '#lib/state/penilaian.svelte.js';
	import { WARNA_STATUS } from '#lib/status.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Progress } from '#lib/components/ui/progress/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import Pertanyaan from '#lib/components/app/Pertanyaan.svelte';
	import PasalChip from '#lib/components/app/PasalChip.svelte';
	import StatusBadge from '#lib/components/app/StatusBadge.svelte';
	import RingkasanStatus from '#lib/components/app/RingkasanStatus.svelte';
	import ProfilDialog from '#lib/components/app/ProfilDialog.svelte';
	import Hero from '#lib/components/app/Hero.svelte';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Undo2 from '@lucide/svelte/icons/undo-2';
	import FileJson from '@lucide/svelte/icons/file-json';
	import { cn } from '#lib/utils.js';

	let semua = $state(false);
	let profilBuka = $state(false);
	let aktif = $state(0);
	let sorot = $state<string | null>(null);

	const status = $derived(Object.fromEntries(penilaian.hasil.baris.map((b) => [b.id, b.status])) as Record<string, Status>);
	const tampil = $derived(LANGKAH.map((l) => pertanyaanTampil(l, status, semua)));
	const terpakai = $derived(LANGKAH.map((_, i) => tampil[i].length > 0));
	const urutanAktif = $derived(LANGKAH.map((_, i) => i).filter((i) => terpakai[i]));
	const posisi = $derived(urutanAktif.filter((i) => i < aktif).length);
	const sebelum = $derived(urutanAktif.findLast((i) => i < aktif));
	const sesudah = $derived(urutanAktif.find((i) => i > aktif));
	const langkah = $derived(LANGKAH[aktif]);
	const terjawab = $derived(
		LANGKAH.map((_, i) => tampil[i].filter((q) => penilaian.jawaban[q.id] !== undefined && penilaian.jawaban[q.id] !== null).length)
	);

	/** status terburuk di sebuah langkah, untuk titik di daftar langkah */
	function statusLangkah(i: number): Status | null {
		const st = LANGKAH[i].kewajiban.map((k) => status[k.id]);
		return STATUS_URUT.find((s) => st.includes(s)) ?? null;
	}

	async function keLangkah(i: number, qid?: string) {
		aktif = i;
		sorot = qid ?? null;
		await tick();
		if (qid) document.getElementById(`q-${qid}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
		else window.scrollTo({ top: 0, behavior: 'smooth' });
	}


	// tautan dari halaman hasil: /penilaian?q=<id pertanyaan>
	$effect(() => {
		const qid = page.url.searchParams.get('q');
		if (qid && LANGKAH_PERTANYAAN[qid] !== undefined) {
			semua = semua || !terpakai[LANGKAH_PERTANYAAN[qid]];
			keLangkah(LANGKAH_PERTANYAAN[qid], qid);
			goto('/penilaian', { replaceState: true });
		}
	});

	const jumlahPertanyaan = $derived(urutanAktif.reduce((n, i) => n + tampil[i].length, 0));
	const jumlahTerjawab = $derived(urutanAktif.reduce((n, i) => n + terjawab[i], 0));
</script>

<svelte:head><title>Kuesioner · Cek Kepatuhan UU PDP</title></svelte:head>

<ProfilDialog bind:open={profilBuka} />

<div class="space-y-6">
	<Hero label="Self-assessment" judul="Kuesioner" sorot="kepatuhan">
		Pertanyaan dibangkitkan dari knowledge base UU 27/2022.
		{#snippet aksi()}
			<Button variant="outline" size="sm" class="border-transparent bg-cream text-ink hover:bg-cream/90 dark:bg-cream dark:hover:bg-cream/90" onclick={() => (profilBuka = true)}>
				<FileJson /> Profil
			</Button>
			<Button
				variant="ghost"
				size="sm"
				class="text-cream hover:bg-white/10 hover:text-cream dark:hover:bg-white/10"
				disabled={!penilaian.riwayat.length}
				onclick={() => penilaian.urungkan()}
			>
				<Undo2 /> Urungkan
			</Button>
		{/snippet}
	</Hero>

	{#if penilaian.kosong}
		<Card.Root class="masuk masuk-1 border-2 border-dashed border-foreground/15 bg-transparent py-4 shadow-none ring-0">
			<Card.Content class="flex flex-wrap items-center gap-2 px-4 text-sm">
				<span class="mr-1 text-muted-foreground">Belum ada jawaban. Isi dari awal, atau mulai dari profil contoh:</span>
				{#each PRESET.slice(0, -1) as p, i (p.nama)}
					<Button variant="secondary" size="xs" onclick={() => penilaian.pakai(PRESET[i].profil, p.nama)}>{p.nama}</Button>
				{/each}
			</Card.Content>
		</Card.Root>
	{:else if penilaian.preset}
		<p class="text-sm text-muted-foreground">
			Profil: <span class="font-medium text-foreground">{penilaian.preset}</span>
		</p>
	{/if}

	<div class="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)_280px]">
		<!-- daftar langkah -->
		<nav aria-label="Langkah kuesioner" class="hidden lg:block">
			<ol class="sticky top-20 max-h-[calc(100svh-6rem)] space-y-0.5 overflow-y-auto pr-1">
				{#each LANGKAH as l, i (l.id)}
					{@const st = statusLangkah(i)}
					<li>
						<button
							type="button"
							disabled={!terpakai[i]}
							onclick={() => keLangkah(i)}
							title={l.subjudul}
							aria-current={i === aktif ? 'step' : undefined}
							class={cn(
								'flex w-full items-center gap-2 rounded-full px-3 py-2 text-left text-sm transition-all hover:bg-foreground/5 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent',
								i === aktif && 'bg-ink font-medium text-cream shadow-md hover:bg-ink dark:bg-cream dark:text-ink dark:hover:bg-cream'
							)}
						>
							<span class={cn('size-2 shrink-0 rounded-full', st ? WARNA_STATUS[st].titik : 'bg-primary')}></span>
							<span class="flex-1 truncate">{l.judul}</span>
							{#if terpakai[i]}
								<span class={cn('text-xs tabular-nums', i === aktif ? 'opacity-70' : 'text-muted-foreground')}>{terjawab[i]}/{tampil[i].length}</span>
							{:else}
								<span class="text-[10px] text-muted-foreground">tidak berlaku</span>
							{/if}
						</button>
					</li>
				{/each}
			</ol>
		</nav>

		<!-- langkah aktif -->
		<section class="min-w-0 space-y-5">
			<select
				class="h-10 w-full rounded-full border bg-card px-4 text-sm lg:hidden"
				aria-label="Pilih langkah"
				value={aktif}
				onchange={(e) => keLangkah(+(e.currentTarget as HTMLSelectElement).value)}
			>
				{#each LANGKAH as l, i (l.id)}
					<option value={i} disabled={!terpakai[i]}>{l.judul}{terpakai[i] ? ` (${terjawab[i]}/${tampil[i].length})` : ' – tidak berlaku'}</option>
				{/each}
			</select>

			<div class="space-y-2">
				<div class="flex items-center justify-between gap-3 text-xs text-muted-foreground">
					<span class="label-tiket">Langkah {Math.min(posisi + 1, urutanAktif.length)} dari {urutanAktif.length}</span>
					<span class="tabular-nums">{jumlahTerjawab} dari {jumlahPertanyaan} pertanyaan terjawab</span>
				</div>
				<Progress value={jumlahTerjawab} max={Math.max(jumlahPertanyaan, 1)} />
			</div>

			<div class="space-y-3 rounded-3xl border border-dashed border-foreground/15 p-5">
				<h2 class="text-2xl font-semibold">{langkah.judul}</h2>
				{#if langkah.kewajiban.length}
					<ul class="space-y-1.5">
						{#each langkah.kewajiban as k (k.id)}
							<li class="flex flex-wrap items-center gap-2 text-sm">
								<PasalChip label={k.pasal} />
								<span class="min-w-0 flex-1">wajib {k.inti.replace(/\s*:\s*$/, '')}</span>
								<StatusBadge status={status[k.id]} />
							</li>
						{/each}
					</ul>
				{:else}
					<p class="text-sm text-muted-foreground">Jawaban di langkah ini menentukan kewajiban mana yang berlaku.</p>
				{/if}
			</div>

			<div class="space-y-4">
				{#each tampil[aktif] as q (q.id)}
					<Pertanyaan {q} nilai={penilaian.jawaban[q.id]} onubah={(v) => penilaian.set(q.id, v)} sorot={sorot === q.id} />
				{:else}
					<p class="rounded-3xl border-2 border-dashed border-foreground/15 p-5 text-sm text-muted-foreground">
						Semua kewajiban di langkah ini tidak berlaku untuk profil Anda, jadi pertanyaan pemenuhannya disembunyikan.
					</p>
				{/each}
				{#if !semua && tampil[aktif].length < langkah.pertanyaan.length}
					<p class="text-xs text-muted-foreground">
						{langkah.pertanyaan.length - tampil[aktif].length} pertanyaan pemenuhan disembunyikan karena kewajibannya tidak berlaku.
					</p>
				{/if}
			</div>

			<div class="flex items-center justify-between gap-3 border-t border-dashed border-foreground/20 pt-5">
				<Button variant="outline" size="lg" disabled={sebelum === undefined} onclick={() => sebelum !== undefined && keLangkah(sebelum)}><ChevronLeft /> Sebelumnya</Button>
				{#if sesudah === undefined}
					<Button size="lg" href="/hasil" class="pr-1.5">Lihat hasil <span class="grid size-8 place-items-center rounded-full bg-ink text-gold"><ChevronRight /></span></Button>
				{:else}
					<Button size="lg" class="pr-1.5" onclick={() => keLangkah(sesudah)}>Berikutnya <span class="grid size-8 place-items-center rounded-full bg-ink text-gold"><ChevronRight /></span></Button>
				{/if}
			</div>
		</section>

		<!-- ringkasan langsung -->
		<aside class="space-y-4">
			<Card.Root class="gap-4 pt-0 pb-4 lg:sticky lg:top-20">
				<Card.Header class="tekstur-garis flex items-center justify-between bg-forest px-4 py-3 text-cream">
					<Card.Title class="text-sm">Hasil sementara</Card.Title>
					<span class="label-tiket rounded-full bg-gold px-2 py-0.5 text-ink">Live</span>
				</Card.Header>
				<Card.Content class="space-y-4 px-4">
					<RingkasanStatus baris={penilaian.hasil.baris} onpilih={(id) => goto(`/hasil#r-${id.replace(/[^A-Za-z0-9]/g, '-')}`)} />
					<Button href="/hasil" variant="secondary" class="w-full">Laporan lengkap</Button>
					<div class="flex items-center gap-2 border-t pt-3">
						<Switch id="semua" bind:checked={semua} />
						<Label for="semua" class="text-xs leading-snug font-normal text-muted-foreground"
							>Tampilkan pertanyaan untuk kewajiban yang tidak berlaku</Label
						>
					</div>
				</Card.Content>
			</Card.Root>
		</aside>
	</div>
</div>
