<script lang="ts">
	import { KB, type Kondisi } from '#lib/kb.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import * as Collapsible from '#lib/components/ui/collapsible/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import PasalChip from '#lib/components/app/PasalChip.svelte';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';

	const C = KB.cakupan;
	const ANGKA: [number, string][] = [
		[C.fakta_domain, 'fakta domain'],
		[C.kelas, 'kelas'],
		[C.kewajiban_dinilai, 'kewajiban dinilai'],
		[C.aturan, 'aturan'],
		[C.pertanyaan, 'pertanyaan kuesioner'],
		[C.triple_rdf, 'triple RDF']
	];
	const jenis = Object.entries(C.per_jenis).sort((a, b) => b[1] - a[1]);
	const maks = Math.max(...Object.values(C.per_jenis));
	const KLS = Object.fromEntries(KB.kelas.map((c) => [c.id, c]));
	const akar = KB.kelas.filter((c) => !c.induk);

	const JENIS_ATURAN: Record<string, string> = { P: 'kapan berlaku', F: 'kapan dipenuhi', K: 'keanggotaan kelas', T: 'turunan' };
	let cari = $state('');
	const aturan = $derived(
		KB.aturan.filter((a) => {
			const q = cari.trim().toLowerCase();
			return !q || `${a.id} ${KB.label[a.kesimpulan] ?? a.kesimpulan} ${a.keterangan} ${a.pasal.join(' ')}`.toLowerCase().includes(q);
		})
	);

	function expr(k: Kondisi, dalam = false): string {
		if (typeof k === 'string') return KB.label[k] ?? k;
		const [op, ...a] = k as [string, ...Kondisi[]];
		if (op === 'not') return `BUKAN (${expr(a[0], true)})`;
		if (a.length === 1) return expr(a[0], dalam);
		const s = a.map((x) => expr(x, true)).join(op === 'all' ? ' DAN ' : ' ATAU ');
		return dalam ? `(${s})` : s;
	}
</script>

<svelte:head><title>Basis pengetahuan · Cek Kepatuhan UU PDP</title></svelte:head>

<div class="space-y-8">
	<div class="space-y-1">
		<h1 class="text-2xl font-semibold tracking-tight">Isi knowledge base</h1>
		<p class="max-w-3xl text-sm text-muted-foreground">
			Semua fakta berasal dari text processing UU 27/2022 dan dapat ditelusuri ke pasalnya. Aturan dan kuesioner dibangkitkan dari
			fakta tersebut.
		</p>
	</div>

	<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
		{#each ANGKA as [n, t] (t)}
			<Card.Root class="gap-1 py-4">
				<Card.Content class="px-4">
					<p class="text-2xl font-semibold tabular-nums">{n.toLocaleString('id-ID')}</p>
					<p class="text-xs text-muted-foreground">{t}</p>
				</Card.Content>
			</Card.Root>
		{/each}
	</div>

	<div class="grid gap-6 lg:grid-cols-2">
		<Card.Root>
			<Card.Header><Card.Title class="text-base">Fakta domain per jenis</Card.Title></Card.Header>
			<Card.Content class="space-y-2">
				{#each jenis as [j, n] (j)}
					<div class="grid grid-cols-[minmax(0,10rem)_1fr_2.5rem] items-center gap-3 text-sm">
						<span class="truncate text-muted-foreground" title={j}>{j}</span>
						<div class="h-2 rounded-full bg-muted">
							<div class="h-2 rounded-full bg-primary" style="width: {(n / maks) * 100}%"></div>
						</div>
						<span class="text-right tabular-nums">{n}</span>
					</div>
				{/each}
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header><Card.Title class="text-base">Kelas dan instance</Card.Title></Card.Header>
			<Card.Content class="space-y-4">
				{#each akar as c (c.id)}
					{@render kelas(c.id, false)}
					{#each KB.kelas.filter((x) => x.induk === c.id) as x (x.id)}
						{@render kelas(x.id, true)}
					{/each}
				{/each}
			</Card.Content>
		</Card.Root>
	</div>

	{#snippet kelas(id: string, anak: boolean)}
		{@const c = KLS[id]}
		<div class={anak ? 'border-l-2 pl-4' : ''}>
			<p class="flex flex-wrap items-center gap-1.5 text-sm font-medium">
				{c.nama}
				<PasalChip label={c.pasal} />
				{#if c.induk}<span class="text-xs font-normal text-muted-foreground">subkelas dari {KLS[c.induk].nama}</span>{/if}
			</p>
			<p class="mt-1 text-xs leading-relaxed text-muted-foreground">
				{#each c.instance as i, n (i.id)}{n ? '; ' : ''}{i.label.length > 90 ? i.label.slice(0, 88) + '…' : i.label}{#if i.dari_kelas}<i>
							(diturunkan dari {KLS[i.dari_kelas].nama})</i
						>{/if}{/each}
			</p>
		</div>
	{/snippet}

	<section class="space-y-3">
		<div class="flex flex-wrap items-end justify-between gap-3">
			<div>
				<h2 class="text-lg font-semibold">Aturan yang dibangkitkan ({KB.aturan.length})</h2>
				<p class="text-sm text-muted-foreground">
					Setiap kewajiban punya aturan <b>P</b> (kapan berlaku) dan <b>F</b> (kapan dipenuhi). Aturan <b>K</b> dan <b>T</b> menurunkan
					keanggotaan kelas.
				</p>
			</div>
			<Input bind:value={cari} type="search" placeholder="Saring aturan" class="max-w-xs" />
		</div>
		<div class="rounded-lg border">
			<Table.Root>
				<Table.Header>
					<Table.Row>
						<Table.Head class="w-32">ID</Table.Head>
						<Table.Head>Kesimpulan dan keterangan</Table.Head>
						<Table.Head class="w-40">Sumber</Table.Head>
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{#each aturan as a (a.id)}
						{@const kode = a.id.replace(KB.kode + '/', '')}
						<Table.Row class="align-top">
							<Table.Cell class="font-mono text-xs">
								{kode}
								<p class="font-sans text-[11px] text-muted-foreground">{JENIS_ATURAN[kode[0]] ?? ''}</p>
							</Table.Cell>
							<Table.Cell class="whitespace-normal">
								<p class="text-sm font-medium">{KB.label[a.kesimpulan] ?? a.kesimpulan}</p>
								<p class="text-sm text-muted-foreground">{a.keterangan}</p>
								<Collapsible.Root>
									<Collapsible.Trigger class="group mt-1 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
										<ChevronDown class="size-3.5 transition-transform group-data-[state=open]:rotate-180" /> Kondisi formal
									</Collapsible.Trigger>
									<Collapsible.Content>
										<p class="mt-1 rounded-md bg-muted p-2 font-mono text-xs leading-relaxed">{expr(a.kondisi)}</p>
									</Collapsible.Content>
								</Collapsible.Root>
							</Table.Cell>
							<Table.Cell class="whitespace-normal">
								<div class="flex flex-wrap gap-1">{#each a.pasal as p (p)}<PasalChip label={p} />{/each}</div>
							</Table.Cell>
						</Table.Row>
					{/each}
				</Table.Body>
			</Table.Root>
		</div>
	</section>
</div>
