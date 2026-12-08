<script lang="ts">
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Textarea } from '#lib/components/ui/textarea/index.js';
	import { penilaian, PRESET } from '#lib/state/penilaian.svelte.js';
	import { validasiProfil } from '#lib/engine.js';
	import { toast } from 'svelte-sonner';

	let { open = $bindable(false) }: { open?: boolean } = $props();
	let teks = $state('');
	let pesan = $state('');
	let tab = $state('contoh');

	$effect(() => {
		if (open) {
			teks = JSON.stringify(penilaian.jawaban, null, 2);
			pesan = '';
		}
	});

	function pakai(i: number | null) {
		if (i === null) penilaian.pakai({}, null);
		else penilaian.pakai(PRESET[i].profil, PRESET[i].nama);
		open = false;
		toast.success(i === null ? 'Jawaban dikosongkan' : `Profil "${PRESET[i].nama}" dimuat`);
	}

	function muat(t: string) {
		let p: unknown;
		try {
			p = JSON.parse(t);
		} catch (e) {
			pesan = 'JSON tidak valid: ' + (e as Error).message;
			return;
		}
		const { bersih, catatan } = validasiProfil(p);
		if (catatan.length && !Object.keys(bersih).length) {
			pesan = catatan[0];
			return;
		}
		penilaian.pakai(bersih, null);
		open = false;
		toast.success(`Profil dimuat: ${Object.keys(bersih).length} jawaban`, {
			description: catatan.length ? `${catatan.length} entri diabaikan karena tidak dikenali.` : undefined
		});
	}

	async function salin() {
		try {
			await navigator.clipboard.writeText(teks);
			toast.success('Profil disalin');
		} catch {
			pesan = 'Tidak bisa menyalin otomatis. Pilih teks lalu tekan Ctrl+C.';
		}
	}

	function unduh() {
		const a = document.createElement('a');
		a.href = URL.createObjectURL(new Blob([teks], { type: 'application/json' }));
		a.download = 'profil.json';
		a.click();
		URL.revokeObjectURL(a.href);
	}

	async function pilihFile(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const f = input.files?.[0];
		if (!f) return;
		teks = await f.text();
		input.value = '';
		muat(teks);
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-xl">
		<Dialog.Header>
			<Dialog.Title>Profil startup</Dialog.Title>
			<Dialog.Description>Muat profil contoh, atau simpan dan muat jawaban sebagai JSON.</Dialog.Description>
		</Dialog.Header>
		<Tabs.Root bind:value={tab}>
			<Tabs.List>
				<Tabs.Trigger value="contoh">Profil contoh</Tabs.Trigger>
				<Tabs.Trigger value="json">JSON</Tabs.Trigger>
			</Tabs.List>
			<Tabs.Content value="contoh" class="space-y-2 pt-2">
				{#each PRESET as p, i (p.nama)}
					<button
						type="button"
						class="flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted"
						onclick={() => pakai(i)}
					>
						<span class="font-medium">{p.nama}</span>
						<span class="text-xs text-muted-foreground">{p.fiktif ? 'contoh fiktif' : 'semua dipenuhi'}</span>
					</button>
				{/each}
				<Button variant="ghost" class="w-full" onclick={() => pakai(null)}>Kosongkan semua jawaban</Button>
			</Tabs.Content>
			<Tabs.Content value="json" class="space-y-3 pt-2">
				<p class="text-xs text-muted-foreground">
					Format sama dengan <code>profil_*.json</code> di notebook: <code>{'{id_pertanyaan: jawaban}'}</code>. Bisa dinilai di
					notebook dengan <code>laporan(muat_profil("profil.json"))</code>.
				</p>
				<Textarea bind:value={teks} spellcheck={false} class="h-[min(16rem,45svh)] resize-y font-mono text-xs field-sizing-fixed" aria-label="Profil JSON" />
				{#if pesan}<p class="text-sm text-destructive" role="status">{pesan}</p>{/if}
				<div class="flex flex-wrap gap-2">
					<Button onclick={() => muat(teks)}>Muat dari teks</Button>
					<Button variant="outline" onclick={salin}>Salin</Button>
					<Button variant="outline" onclick={unduh}>Unduh</Button>
					<Button variant="outline" onclick={() => document.getElementById('file-profil')?.click()}>Pilih file…</Button>
					<input id="file-profil" type="file" accept=".json,application/json" class="hidden" onchange={pilihFile} />
				</div>
			</Tabs.Content>
		</Tabs.Root>
	</Dialog.Content>
</Dialog.Root>
