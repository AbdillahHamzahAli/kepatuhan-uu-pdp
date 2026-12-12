<script lang="ts">
	import { KB } from '#lib/kb.js';
	import {
		INDEX_FORM,
		INDEX_KEWAJIBAN,
		hitungPerStatus,
		jelaskan,
		type BarisHasil,
		type Fakta
	} from '#lib/engine.js';
	import { WARNA_STATUS, NAMA_STATUS } from '#lib/status.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Collapsible from '#lib/components/ui/collapsible/index.js';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import PasalChip from './PasalChip.svelte';
	import JejakPenalaran from './JejakPenalaran.svelte';
	import SaranTindakLanjut from './SaranTindakLanjut.svelte';
	import { saranUntuk } from '#lib/saran.js';
	import { cn } from '#lib/utils.js';

	let {
		baris,
		F,
		ontanya
	}: { baris: BarisHasil[]; F: Fakta; ontanya?: (qid: string) => void } = $props();

	const per = $derived(hitungPerStatus(baris));
	const patuhKhusus = $derived(per['PATUH'].filter((b) => !b.umum));
	const patuhUmum = $derived(per['PATUH'].filter((b) => b.umum));
	const adaSanksi = $derived(per['TIDAK PATUH'].some((b) => b.sanksi));
	const domId = (id: string) => 'r-' + id.replace(/[^A-Za-z0-9]/g, '-');
</script>

{#snippet kepala(b: BarisHasil)}
	<div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
		<PasalChip label={b.pasal} />
		<span class="text-sm font-medium first-letter:uppercase">{b.kewajiban}</span>
	</div>
{/snippet}

{#snippet judulBagian(status: keyof typeof WARNA_STATUS, n: number)}
	<h3 class="flex items-center gap-2 text-sm font-semibold">
		<span class={cn('size-2.5 rounded-full', WARNA_STATUS[status].titik)}></span>
		{NAMA_STATUS[status]}
		<span class="font-normal text-muted-foreground">{n}</span>
	</h3>
{/snippet}

<div class="space-y-8">
	{#if per['TIDAK PATUH'].length}
		<section class="space-y-3">
			{@render judulBagian('TIDAK PATUH', per['TIDAK PATUH'].length)}
			{#each per['TIDAK PATUH'] as b (b.id)}
				<Card.Root id={domId(b.id)} class="gap-3 border-l-4 border-l-st-tp py-4">
					<Card.Content class="space-y-3 px-4">
						{@render kepala(b)}
						<SaranTindakLanjut saran={saranUntuk(b.id, F)} {ontanya} />
						<Collapsible.Root>
							<Collapsible.Trigger class="group flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
								<ChevronDown class="size-3.5 transition-transform group-data-[state=open]:rotate-180" /> Mengapa kewajiban ini berlaku
							</Collapsible.Trigger>
							<Collapsible.Content class="pt-2">
								<JejakPenalaran nodes={jelaskan(`pemicu:${b.id}`, F)} />
							</Collapsible.Content>
						</Collapsible.Root>
					</Card.Content>
				</Card.Root>
			{/each}
		</section>
	{/if}

	{#if per['TIDAK DAPAT DITENTUKAN'].length}
		<section class="space-y-3">
			{@render judulBagian('TIDAK DAPAT DITENTUKAN', per['TIDAK DAPAT DITENTUKAN'].length)}
			{#each per['TIDAK DAPAT DITENTUKAN'] as b (b.id)}
				<Card.Root id={domId(b.id)} class="gap-3 border-l-4 border-l-st-td py-4">
					<Card.Content class="space-y-2 px-4">
						{@render kepala(b)}
						<p class="text-xs text-muted-foreground">Perlu dijawab:</p>
						<ul class="space-y-1">
							{#each b.belumDijawab as qid (qid)}
								<li>
									{#if ontanya && INDEX_FORM[qid]}
										<button
											type="button"
											class="text-left text-sm underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-foreground"
											onclick={() => ontanya(qid)}>{INDEX_FORM[qid].teks}</button
										>
									{:else}
										<span class="text-sm">{INDEX_FORM[qid]?.teks ?? qid}</span>
									{/if}
								</li>
							{/each}
						</ul>
					</Card.Content>
				</Card.Root>
			{/each}
		</section>
	{/if}

	{#if per['DIALIHKAN'].length}
		<section class="space-y-3">
			{@render judulBagian('DIALIHKAN', per['DIALIHKAN'].length)}
			{#each per['DIALIHKAN'] as b (b.id)}
				<Card.Root id={domId(b.id)} class="gap-3 border-l-4 border-l-st-da py-4">
					<Card.Content class="space-y-2 px-4">
						{@render kepala(b)}
						<p class="text-sm">
							Tidak terpenuhi, tetapi undang-undang menyediakan kewajiban pengganti. Penilaian dialihkan ke
							{#each KB.pengganti[b.id] ?? [] as d, i (d)}{i ? ', ' : ''}<PasalChip label={INDEX_KEWAJIBAN[d].pasal} />{/each}.
						</p>
						{#each KB.pengganti[b.id] ?? [] as d (d)}
							<p class="border-l-2 border-st-da pl-3 text-sm text-muted-foreground italic">
								<PasalChip label={INDEX_KEWAJIBAN[d].pasal} /> {INDEX_KEWAJIBAN[d].teks}
							</p>
						{/each}
					</Card.Content>
				</Card.Root>
			{/each}
		</section>
	{/if}

	{#if per['PATUH'].length}
		<section class="space-y-3">
			{@render judulBagian('PATUH', per['PATUH'].length)}
			{#each patuhKhusus as b (b.id)}
				<Card.Root id={domId(b.id)} class="gap-3 border-l-4 border-l-st-pa py-4">
					<Card.Content class="space-y-2 px-4">
						{@render kepala(b)}
						<Collapsible.Root>
							<Collapsible.Trigger class="group flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
								<ChevronDown class="size-3.5 transition-transform group-data-[state=open]:rotate-180" /> Jejak penalaran
							</Collapsible.Trigger>
							<Collapsible.Content class="pt-2">
								<JejakPenalaran nodes={jelaskan(`pemicu:${b.id}`, F)} />
							</Collapsible.Content>
						</Collapsible.Root>
					</Card.Content>
				</Card.Root>
			{/each}
			{#if patuhUmum.length}
				<p class="text-sm leading-loose text-muted-foreground">
					{patuhUmum.length} kewajiban umum Pengendali Data Pribadi juga dipenuhi:
					{#each patuhUmum as b (b.id)}<PasalChip label={b.pasal} class="mr-1" />{/each}
				</p>
			{/if}
		</section>
	{/if}

	{#if per['TIDAK BERLAKU'].length}
		<section class="space-y-2">
			{@render judulBagian('TIDAK BERLAKU', per['TIDAK BERLAKU'].length)}
			<p class="text-sm leading-loose text-muted-foreground">
				{#each per['TIDAK BERLAKU'] as b (b.id)}<PasalChip label={b.pasal} class="mr-1" />{/each}
			</p>
		</section>
	{/if}

	{#if per['TIDAK PATUH'].length}
		<p class="text-xs text-muted-foreground">
			Saran tindak lanjut hanya disusun dari isi basis pengetahuan (teks UU 27/2022, aturan, dan kuesioner). Saran tidak memuat langkah
			teknis di luar teks undang-undang dan bukan nasihat hukum.
		</p>
	{/if}

	{#if adaSanksi}
		<Alert.Root>
			<TriangleAlert />
			<Alert.Title>Potensi sanksi administratif</Alert.Title>
			<Alert.Description class="space-y-1">
				<p>
					Menurut {#each KB.sanksi.sumber as s (s)}<PasalChip label={s} />{/each}: {KB.sanksi.bentuk.join('; ')}.
				</p>
				{#each KB.sanksi.denda as d (d)}<p class="text-xs">{d}</p>{/each}
			</Alert.Description>
		</Alert.Root>
	{/if}
</div>
