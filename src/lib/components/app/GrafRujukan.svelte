<script lang="ts">
	import { onMount } from 'svelte';
	import { SIMPUL, SISI, type Simpul } from '#lib/graf.js';
	import { labelId } from '#lib/pasal.js';
	import { pasalDialog } from '#lib/state/pasal.svelte.js';
	import PasalChip from './PasalChip.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import Plus from '@lucide/svelte/icons/plus';
	import Minus from '@lucide/svelte/icons/minus';
	import Maximize from '@lucide/svelte/icons/maximize';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';

	type Titik = Simpul & { x: number; y: number; vx: number; vy: number; r: number; tetap: boolean };

	// Posisi awal spiral golden-angle supaya tata letak selalu sama setiap kali dibuka.
	const titik: Titik[] = $state(
		SIMPUL.map((s, i) => {
			const a = i * 2.39996;
			const d = 22 * Math.sqrt(i + 1);
			return { ...s, x: Math.cos(a) * d, y: Math.sin(a) * d, vx: 0, vy: 0, r: 4 + Math.sqrt(s.keluar + s.masuk) * 2.6, tetap: false };
		})
	);
	const idx = new Map(SIMPUL.map((s, i) => [s.id, i]));
	const sisi = SISI.map((s) => ({ ...s, a: idx.get(s.dari)!, b: idx.get(s.ke)! }));

	let lebar = $state(800);
	let tinggi = $state(560);
	let zoom = $state(1);
	let geser = $state({ x: 0, y: 0 });
	let hover = $state<string | null>(null);
	let pilih = $state<string | null>(null);
	let svg: SVGSVGElement;

	const fokus = $derived(hover ?? pilih);
	const tetangga = $derived.by(() => {
		if (!fokus) return null;
		const t = new Set([fokus]);
		for (const s of SISI) {
			if (s.dari === fokus) t.add(s.ke);
			if (s.ke === fokus) t.add(s.dari);
		}
		return t;
	});
	const terpilih = $derived(pilih ? titik[idx.get(pilih)!] : null);
	const noPs = (id: string) => Number(id.split('Ps')[1]);
	const keluar = $derived(pilih ? SISI.filter((s) => s.dari === pilih).sort((a, b) => noPs(a.ke) - noPs(b.ke)) : []);
	const masuk = $derived(pilih ? SISI.filter((s) => s.ke === pilih).sort((a, b) => noPs(a.dari) - noPs(b.dari)) : []);

	// Simulasi gaya sederhana: tolak-menolak antarsimpul, pegas pada sisi, tarikan ke pusat.
	let alpha = 1;
	let raf = 0;
	let sudahPas = false;
	function langkah() {
		const n = titik.length;
		for (let i = 0; i < n; i++)
			for (let j = i + 1; j < n; j++) {
				const p = titik[i];
				const q = titik[j];
				const dx = q.x - p.x || 0.01;
				const dy = q.y - p.y || 0.01;
				const min = p.r + q.r + 14;
				const d2 = Math.max(dx * dx + dy * dy, 25);
				if (d2 > 260 * 260) continue; // jangkauan terbatas agar komponen kecil tidak terlempar jauh
				const f = ((d2 < min * min ? 4000 : 1000) / d2) * alpha;
				p.vx -= dx * f * 0.05;
				p.vy -= dy * f * 0.05;
				q.vx += dx * f * 0.05;
				q.vy += dy * f * 0.05;
			}
		for (const s of sisi) {
			const p = titik[s.a];
			const q = titik[s.b];
			const dx = q.x - p.x;
			const dy = q.y - p.y;
			const d = Math.hypot(dx, dy) || 1;
			const f = ((d - 70) / d) * 0.04 * alpha;
			p.vx += dx * f;
			p.vy += dy * f;
			q.vx -= dx * f;
			q.vy -= dy * f;
		}
		for (const p of titik) {
			if (p.tetap) {
				p.vx = p.vy = 0;
				continue;
			}
			p.vx = (p.vx - p.x * 0.02 * alpha) * 0.6;
			p.vy = (p.vy - p.y * 0.02 * alpha) * 0.6;
			p.x += p.vx;
			p.y += p.vy;
		}
		alpha = Math.max(alpha * 0.985, 0.002);
	}
	function jalankan() {
		cancelAnimationFrame(raf);
		const tik = () => {
			langkah();
			if (!sudahPas && alpha < 0.04) {
				sudahPas = true;
				pas();
			}
			if (alpha > 0.01 || seret) raf = requestAnimationFrame(tik);
		};
		raf = requestAnimationFrame(tik);
	}
	function panaskan(a = 0.5) {
		alpha = Math.max(alpha, a);
		jalankan();
	}

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			for (let i = 0; i < 400; i++) langkah();
			sudahPas = true;
			pas();
		} else jalankan();
		const roda = (e: WheelEvent) => {
			e.preventDefault();
			const k = Math.exp(-e.deltaY * 0.0015);
			perbesarDi(k, e.clientX, e.clientY);
		};
		svg.addEventListener('wheel', roda, { passive: false });
		return () => {
			cancelAnimationFrame(raf);
			cancelAnimationFrame(rafKamera);
			svg.removeEventListener('wheel', roda);
		};
	});

	function keGraf(cx: number, cy: number) {
		const r = svg.getBoundingClientRect();
		return { x: (cx - r.left - lebar / 2 - geser.x) / zoom, y: (cy - r.top - tinggi / 2 - geser.y) / zoom };
	}
	function perbesarDi(k: number, cx?: number, cy?: number) {
		const z = Math.min(4, Math.max(0.3, zoom * k));
		const r = svg.getBoundingClientRect();
		const ox = (cx ?? r.left + lebar / 2) - r.left - lebar / 2;
		const oy = (cy ?? r.top + tinggi / 2) - r.top - tinggi / 2;
		geser = { x: ox - ((ox - geser.x) * z) / zoom, y: oy - ((oy - geser.y) * z) / zoom };
		zoom = z;
	}

	// Seret simpul, atau geser kanvas bila menekan area kosong. Gerakan < 4px dihitung klik.
	let seret: { i: number | null; sx: number; sy: number; gx: number; gy: number; pindah: boolean } | null = $state(null);
	function tekan(e: PointerEvent, i: number | null) {
		svg.setPointerCapture(e.pointerId);
		seret = { i, sx: e.clientX, sy: e.clientY, gx: geser.x, gy: geser.y, pindah: false };
		if (i !== null) {
			titik[i].tetap = true;
			panaskan(0.3);
		}
	}
	function gerak(e: PointerEvent) {
		if (!seret) return;
		if (Math.hypot(e.clientX - seret.sx, e.clientY - seret.sy) > 4) seret.pindah = true;
		if (seret.i === null) geser = { x: seret.gx + e.clientX - seret.sx, y: seret.gy + e.clientY - seret.sy };
		else {
			const g = keGraf(e.clientX, e.clientY);
			titik[seret.i].x = g.x;
			titik[seret.i].y = g.y;
			alpha = Math.max(alpha, 0.3);
		}
	}
	function lepas() {
		if (!seret) return;
		const { i, pindah } = seret;
		if (i !== null) titik[i].tetap = false;
		if (!pindah) pilih = i === null ? null : titik[i].id === pilih ? null : titik[i].id;
		seret = null;
	}
	let rafKamera = 0;
	function kameraKe(z: number, g: { x: number; y: number }) {
		cancelAnimationFrame(rafKamera);
		const z0 = zoom;
		const g0 = { ...geser };
		const t0 = performance.now();
		const tik = (t: number) => {
			const k = Math.min(1, (t - t0) / 450);
			const e = 1 - Math.pow(1 - k, 3);
			zoom = z0 + (z - z0) * e;
			geser = { x: g0.x + (g.x - g0.x) * e, y: g0.y + (g.y - g0.y) * e };
			if (k < 1) rafKamera = requestAnimationFrame(tik);
		};
		rafKamera = requestAnimationFrame(tik);
	}
	function pas() {
		const xs = titik.map((p) => p.x);
		const ys = titik.map((p) => p.y);
		const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
		const z = Math.min(1.6, Math.max(0.3, Math.min(lebar / (x1 - x0 + 90), tinggi / (y1 - y0 + 90))));
		kameraKe(z, { x: (-(x0 + x1) / 2) * z, y: (-(y0 + y1) / 2) * z });
	}
	function fokusKe(id: string) {
		const p = titik[idx.get(id)!];
		pilih = id;
		cari = '';
		const z = Math.max(zoom, 1.4);
		kameraKe(z, { x: -p.x * z, y: -p.y * z });
	}
	function reset() {
		pilih = null;
		panaskan(0.4);
		pas();
	}

	let cari = $state('');
	const hasilCari = $derived.by(() => {
		const q = cari.trim().toLowerCase().replace(/^(pasal|ps)\s*/, '');
		if (!q) return [];
		return SIMPUL.filter((s) => s.id.split('Ps')[1].startsWith(q) || s.label.toLowerCase().includes(q)).slice(0, 6);
	});

	// Sisi melengkung (kurva kuadratik); ujungnya dipotong di tepi lingkaran supaya mata panah terlihat.
	function kurva(a: Titik, b: Titik) {
		const dx = b.x - a.x;
		const dy = b.y - a.y;
		const d = Math.hypot(dx, dy) || 1;
		const cx = (a.x + b.x) / 2 - (dy / d) * d * 0.12;
		const cy = (a.y + b.y) / 2 + (dx / d) * d * 0.12;
		const potong = (p: Titik, jarak: number) => {
			const ux = cx - p.x;
			const uy = cy - p.y;
			const l = Math.hypot(ux, uy) || 1;
			return `${p.x + (ux / l) * jarak} ${p.y + (uy / l) * jarak}`;
		};
		return `M${potong(a, a.r)} Q${cx} ${cy} ${potong(b, b.r + 3)}`;
	}
	const pendek = (id: string) => labelId(id).replace('Pasal ', 'Ps ');
	const WARNA = { keluar: 'var(--gold)', masuk: 'oklch(0.75 0.12 230)', biasa: 'oklch(0.72 0.07 195 / 40%)' };
	const titikHover = $derived(hover ? titik[idx.get(hover)!] : null);
</script>

<div class="grid gap-4 lg:grid-cols-[1fr_20rem]">
	<div
		class="relative h-[34rem] overflow-hidden rounded-3xl bg-ink ring-1 ring-white/5 select-none sm:h-[40rem]"
		style="background-image: radial-gradient(oklch(1 0 0 / 7%) 1px, transparent 1.2px); background-size: {22 * zoom}px {22 * zoom}px; background-position: {lebar / 2 + geser.x}px {tinggi / 2 + geser.y}px;"
		bind:clientWidth={lebar}
		bind:clientHeight={tinggi}
	>
		<div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,oklch(0.18_0.01_150/80%))]"></div>
		<svg
			bind:this={svg}
			width={lebar}
			height={tinggi}
			class="relative block cursor-grab touch-none active:cursor-grabbing"
			role="img"
			aria-label="Graf rujukan antarpasal UU PDP"
			onpointerdown={(e) => tekan(e, null)}
			onpointermove={gerak}
			onpointerup={lepas}
			onpointercancel={lepas}
		>
			<defs>
				{#each Object.entries(WARNA) as [id, warna] (id)}
					<marker id="panah-{id}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
						<path d="M0 1.2 L10 5 L0 8.8 Q2.2 5 0 1.2z" fill={warna} />
					</marker>
				{/each}
				<filter id="pendar" x="-100%" y="-100%" width="300%" height="300%">
					<feGaussianBlur stdDeviation="5" />
				</filter>
			</defs>
			<g transform="translate({lebar / 2 + geser.x} {tinggi / 2 + geser.y}) scale({zoom})">
				{#each sisi as s (s.dari + s.ke)}
					{@const d = kurva(titik[s.a], titik[s.b])}
					{@const jenis = fokus === s.dari ? 'keluar' : fokus === s.ke ? 'masuk' : 'biasa'}
					<path
						{d}
						fill="none"
						stroke={WARNA[jenis]}
						stroke-width={(jenis === 'biasa' ? 0.9 : 1.8) / Math.sqrt(zoom)}
						marker-end="url(#panah-{jenis})"
						opacity={fokus && jenis === 'biasa' ? 0.08 : 1}
						class="transition-opacity duration-300"
					/>
					{#if jenis !== 'biasa'}
						<path
							{d}
							fill="none"
							stroke="var(--cream)"
							stroke-opacity="0.85"
							stroke-width={1.4 / Math.sqrt(zoom)}
							stroke-dasharray="2 10"
							stroke-linecap="round"
							class="alir pointer-events-none"
						/>
					{/if}
				{/each}
				{#each titik as p, i (p.id)}
					{@const redup = tetangga && !tetangga.has(p.id)}
					{@const warna = p.kewajiban ? 'var(--gold)' : 'oklch(0.68 0.24 340)'}
					{@const sorot = fokus === p.id || p.id === pilih}
					<g
						transform="translate({p.x} {p.y})"
						opacity={redup ? 0.15 : 1}
						class="simpul cursor-pointer transition-opacity duration-300 outline-none"
						role="button"
						tabindex="0"
						aria-label="{p.label}: merujuk {p.keluar}, dirujuk {p.masuk}"
						onpointerdown={(e) => {
							e.stopPropagation();
							tekan(e, i);
						}}
						onpointerenter={() => (hover = p.id)}
						onpointerleave={() => (hover = null)}
						onkeydown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
								pilih = pilih === p.id ? null : p.id;
							}
						}}
					>
						{#if sorot || (tetangga && tetangga.has(p.id))}
							<circle r={p.r * (sorot ? 2.2 : 1.6)} fill={warna} opacity={sorot ? 0.55 : 0.3} filter="url(#pendar)" />
						{/if}
						{#if p.id === pilih}
							<circle r={p.r + 4.5} fill="none" stroke="var(--cream)" stroke-width={1.3 / zoom} stroke-dasharray="3 3" class="putar" />
						{/if}
						<circle r={p.r} fill={warna} stroke="oklch(0.2 0.01 150)" stroke-width={1.5 / zoom} class="inti" />
						{#if zoom > 0.85 || p.r > 7.5 || sorot || (tetangga && tetangga.has(p.id))}
							<text
								y={p.r + 12 / Math.sqrt(zoom)}
								text-anchor="middle"
								font-size={(sorot ? 12.5 : 10.5) / Math.sqrt(zoom)}
								font-weight={sorot ? 600 : 400}
								fill="var(--cream)"
								fill-opacity={sorot ? 1 : 0.72}
								stroke="var(--ink)"
								stroke-width={3 / Math.sqrt(zoom)}
								paint-order="stroke"
								class="pointer-events-none">{pendek(p.id)}</text
							>
						{/if}
					</g>
				{/each}
			</g>
		</svg>

		<div class="absolute top-3 left-3 w-56">
			<input
				bind:value={cari}
				type="search"
				placeholder="Cari pasal, mis. 36"
				class="h-9 w-full rounded-3xl border border-white/10 bg-white/10 px-4 text-sm text-cream placeholder:text-cream/45 backdrop-blur focus:border-gold focus:outline-none"
				onkeydown={(e) => {
					if (e.key === 'Enter' && hasilCari[0]) fokusKe(hasilCari[0].id);
				}}
			/>
			{#if hasilCari.length}
				<ul class="mt-1.5 overflow-hidden rounded-2xl border border-white/10 bg-ink/95 py-1 text-sm text-cream shadow-xl backdrop-blur">
					{#each hasilCari as s (s.id)}
						<li>
							<button type="button" class="flex w-full items-center gap-2 px-3 py-1.5 text-left hover:bg-white/10" onclick={() => fokusKe(s.id)}>
								<span class="size-2 rounded-3xl {s.kewajiban ? 'bg-gold' : 'bg-[oklch(0.68_0.24_340)]'}"></span>
								{s.label}
								<span class="ml-auto text-xs text-cream/50">{s.keluar}→ · →{s.masuk}</span>
							</button>
						</li>
					{/each}
				</ul>
			{/if}
		</div>

		{#if titikHover && !seret}
			<div
				class="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl bg-cream px-3 py-1.5 text-xs text-ink shadow-lg"
				style="left: {lebar / 2 + geser.x + titikHover.x * zoom}px; top: {tinggi / 2 + geser.y + (titikHover.y - titikHover.r) * zoom - 10}px"
			>
				<p class="font-semibold">{titikHover.label}</p>
				<p class="text-ink/70">merujuk {titikHover.keluar} · dirujuk {titikHover.masuk}</p>
			</div>
		{/if}

		<div class="absolute top-3 right-3 flex flex-col gap-1.5">
			{#each [{ Ikon: Plus, aksi: () => perbesarDi(1.25), label: 'Perbesar' }, { Ikon: Minus, aksi: () => perbesarDi(0.8), label: 'Perkecil' }, { Ikon: Maximize, aksi: reset, label: 'Pas ke layar' }] as { Ikon, aksi, label } (label)}
				<Button size="icon-sm" variant="ghost" class="rounded-3xl bg-white/10 text-cream hover:bg-white/20 hover:text-cream" onclick={aksi} aria-label={label} title={label}>
					<Ikon />
				</Button>
			{/each}
		</div>

		<div class="pointer-events-none absolute bottom-3 left-3 space-y-1 rounded-2xl bg-black/35 px-3 py-2 text-[11px] text-cream/85 backdrop-blur">
			<p class="flex items-center gap-2"><span class="size-2.5 rounded-3xl bg-gold"></span>Pasal berisi kewajiban yang dinilai</p>
			<p class="flex items-center gap-2"><span class="size-2.5 rounded-3xl bg-[oklch(0.68_0.24_340)]"></span>Pasal lain yang terkait</p>
			<p class="flex items-center gap-2"><span class="h-0.5 w-4 bg-gold"></span>merujuk ke (keluar)</p>
			<p class="flex items-center gap-2"><span class="h-0.5 w-4 bg-[oklch(0.75_0.12_230)]"></span>dirujuk oleh (masuk)</p>
		</div>
	</div>

	<aside class="flex flex-col gap-4 rounded-3xl border bg-card p-5 text-sm lg:h-[40rem]">
		{#if terpilih}
			<div class="shrink-0 space-y-2">
				<p class="text-xs text-muted-foreground">Bab {terpilih.bab ?? '-'}</p>
				<h3 class="text-lg font-semibold">{terpilih.label}</h3>
				<div class="flex flex-wrap items-center gap-2">
					{#if terpilih.kewajiban}<span class="inline-flex h-8 items-center rounded-3xl bg-gold px-3.5 text-xs font-medium text-ink">kewajiban dinilai</span>{/if}
					<Button size="sm" variant="outline" class="rounded-3xl" onclick={() => pasalDialog.tampilkanId(terpilih.id)}>Buka teks pasal</Button>
				</div>
			</div>
			<div class="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain lg:pr-1">
				{@render daftar('Merujuk ke', keluar, 'keluar')}
				{@render daftar('Dirujuk oleh', masuk, 'masuk')}
			</div>
		{:else}
			<h3 class="font-semibold">Cara membaca graf</h3>
			<p class="text-muted-foreground">
				Panah <b>A → B</b> berarti teks Pasal A menyebut Pasal B, biasanya lewat frasa “sebagaimana dimaksud dalam Pasal B”. Jadi
				Pasal A bergantung pada isi Pasal B.
			</p>
			<p class="text-muted-foreground">
				Ukuran lingkaran sebanding dengan jumlah rujukan. Arahkan kursor ke simpul untuk menyorot tetangganya, klik untuk melihat
				rinciannya, seret untuk memindahkan, dan gunakan roda tetikus untuk zoom.
			</p>
			<p class="text-muted-foreground">
				{SIMPUL.length} pasal, {SISI.length} rujukan berarah. Rujukan di dalam pasal yang sama tidak digambar.
			</p>
			<div>
				<p class="mb-1.5 text-xs font-medium text-muted-foreground">Paling banyak dirujuk</p>
				<div class="flex flex-wrap gap-1.5">
					{#each [...SIMPUL].sort((a, b) => b.masuk - a.masuk).slice(0, 6) as s (s.id)}
						<button
							type="button"
							class="rounded-3xl border px-2 py-0.5 text-xs hover:border-gold hover:bg-gold hover:text-ink"
							onclick={() => (pilih = s.id)}>{s.label} · {s.masuk}</button
						>
					{/each}
				</div>
			</div>
		{/if}
	</aside>
</div>

{#snippet daftar(judul: string, isi: typeof SISI, arah: 'keluar' | 'masuk')}
	<div>
		<p class="sticky top-0 z-10 mb-1 flex items-center gap-1.5 bg-card py-1 text-xs font-medium text-muted-foreground">
			{#if arah === 'keluar'}<ArrowRight class="size-3.5 text-gold" />{:else}<ArrowLeft class="size-3.5 text-[oklch(0.6_0.12_230)]" />{/if}
			{judul} ({isi.length})
		</p>
		{#if isi.length}
			<ul class="max-h-64 space-y-2 overflow-y-auto overscroll-contain pr-1 lg:max-h-none lg:overflow-visible lg:pr-0">
				{#each isi as s (s.dari + s.ke)}
					{@const lawan = arah === 'keluar' ? s.ke : s.dari}
					<li class="rounded-2xl bg-muted/50 p-2.5">
						<button type="button" class="font-medium hover:underline" onclick={() => (pilih = lawan)}>{labelId(lawan)}</button>
						<div class="mt-1 space-y-1 text-xs text-muted-foreground">
							{#each s.rincian as r, n (n)}
								<p class="flex flex-wrap items-center gap-1"><PasalChip id={r.dari} /> → <PasalChip id={r.ke} /></p>
							{/each}
						</div>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="text-xs text-muted-foreground">Tidak ada.</p>
		{/if}
	</div>
{/snippet}

<style>
	.alir {
		animation: alir 0.9s linear infinite;
	}
	@keyframes alir {
		from {
			stroke-dashoffset: 12;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	.putar {
		animation: alir 1.2s linear infinite;
	}
	.simpul .inti {
		transition: r 0.2s;
	}
	.simpul:hover .inti,
	.simpul:focus-visible .inti {
		stroke: var(--cream);
	}
	@media (prefers-reduced-motion: reduce) {
		.alir,
		.putar {
			animation: none;
		}
	}
</style>
