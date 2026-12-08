// Membagi 58 pertanyaan form menjadi langkah wizard: satu langkah profil pemrosesan data,
// lalu satu langkah per pasal yang memuat kewajiban dinilai beserta pertanyaannya.
import { KB, type Kewajiban, type Pertanyaan, type Status } from './kb';

export interface Langkah {
	id: string;
	judul: string;
	subjudul: string;
	kewajiban: Kewajiban[];
	pertanyaan: Pertanyaan[];
}

/** ID kewajiban pemilik pertanyaan; null untuk pertanyaan profil (data dan kelas). */
export function kewajibanDari(q: Pertanyaan): string | null {
	if (q.id === 'data' || q.id.startsWith('kelas:')) return null;
	return q.id.split(':')[1].split('#')[0];
}

const nomorPasal = (k: Kewajiban) => k.pasal.match(/^Pasal \d+[A-Z]?/)![0];

function bangunLangkah(): Langkah[] {
	const profil: Langkah = {
		id: 'profil',
		judul: 'Profil pemrosesan data',
		subjudul: '',
		kewajiban: [],
		pertanyaan: []
	};
	const perPasal = new Map<string, Langkah>();
	for (const k of KB.kewajiban) {
		const p = nomorPasal(k);
		if (!perPasal.has(p)) perPasal.set(p, { id: p.replace(' ', '-').toLowerCase(), judul: p, subjudul: '', kewajiban: [], pertanyaan: [] });
		perPasal.get(p)!.kewajiban.push(k);
	}
	const keLangkah = new Map<string, Langkah>();
	for (const l of perPasal.values()) for (const k of l.kewajiban) keLangkah.set(k.id, l);
	for (const q of KB.form) {
		const kid = kewajibanDari(q);
		(kid && keLangkah.get(kid) ? keLangkah.get(kid)! : profil).pertanyaan.push(q);
	}
	const langkah = [...perPasal.values()].filter((l) => l.pertanyaan.length);
	for (const l of langkah)
		l.subjudul = l.kewajiban.map((k) => k.inti.replace(/\s*:\s*$/, '')).join(' · ');
	return [profil, ...langkah];
}

export const LANGKAH = bangunLangkah();

/** Pertanyaan yang tampil di sebuah langkah, mengikuti status kewajiban saat ini. */
export function pertanyaanTampil(l: Langkah, status: Record<string, Status>, semua: boolean): Pertanyaan[] {
	return l.pertanyaan.filter((q) => {
		if (semua || q.peran !== 'pemenuhan') return true;
		const kid = kewajibanDari(q);
		return !kid || status[kid] !== 'TIDAK BERLAKU';
	});
}

/** Indeks langkah tempat sebuah pertanyaan berada. */
export const LANGKAH_PERTANYAAN: Record<string, number> = Object.fromEntries(
	LANGKAH.flatMap((l, i) => l.pertanyaan.map((q) => [q.id, i]))
);
