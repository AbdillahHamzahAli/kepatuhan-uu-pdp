// Profil kuesioner yang sedang diisi. Disimpan di localStorage dan dipakai bersama
// oleh halaman kuesioner dan halaman hasil.
import { browser } from '$app/env';
import { KB, type Jawaban, type Profil } from '#lib/kb.js';
import { nilaiKepatuhan, normalProfil } from '#lib/engine.js';

const KUNCI = 'kbs-uupdp-svelte-v1';
const salin = <T>(x: T): T => JSON.parse(JSON.stringify(x));

class Penilaian {
	jawaban = $state<Profil>({});
	/** nama profil contoh yang sedang dipakai, null bila diubah pengguna */
	preset = $state<string | null>(null);
	riwayat = $state<string[]>([]);

	hasil = $derived(nilaiKepatuhan(this.jawaban));

	constructor() {
		let awal: { jawaban?: Profil; preset?: string | null } | null = null;
		if (browser) {
			try {
				awal = JSON.parse(localStorage.getItem(KUNCI) ?? 'null');
			} catch {
				awal = null;
			}
		}
		if (awal?.jawaban) {
			this.jawaban = awal.jawaban;
			this.preset = awal.preset ?? null;
		}
		if (browser)
			$effect.root(() => {
				$effect(() => {
					try {
						localStorage.setItem(KUNCI, JSON.stringify({ jawaban: this.jawaban, preset: this.preset }));
					} catch {
						/* penyimpanan tidak tersedia */
					}
				});
			});
	}

	get kosong() {
		return Object.keys(this.jawaban).length === 0;
	}

	private dorong() {
		this.riwayat = [...this.riwayat.slice(-59), JSON.stringify({ jawaban: this.jawaban, preset: this.preset })];
	}

	set(id: string, v: Jawaban) {
		this.dorong();
		this.jawaban = { ...this.jawaban, [id]: v };
		this.preset = null;
	}

	pakai(profil: Profil, nama: string | null) {
		this.dorong();
		this.jawaban = normalProfil(salin(profil));
		this.preset = nama;
	}

	urungkan() {
		const s = this.riwayat.at(-1);
		if (!s) return;
		this.riwayat = this.riwayat.slice(0, -1);
		const d = JSON.parse(s);
		this.jawaban = d.jawaban;
		this.preset = d.preset;
	}
}

export const penilaian = new Penilaian();

export const PRESET = [
	...KB.startup.map((s) => ({ nama: s.nama, profil: s.profil, fiktif: true })),
	{ nama: 'Profil dasar (patuh minimal)', profil: KB.profil_dasar, fiktif: false }
];
