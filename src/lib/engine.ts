// Mesin inferensi Fase 3 (forward chaining, logika tiga nilai Kleene).
// Port dari fungsi notebook: evaluasi, inferensi, fakta_kurang, jelaskan,
// profil_ke_fakta, nilai_kepatuhan, penyebab_tidak_patuh.
import { KB, type Aturan, type Kondisi, type Profil, type Status } from './kb';

export type Nilai = boolean | null;
export type Fakta = Record<string, Nilai>;

export const STATUS_URUT: Status[] = ['TIDAK PATUH', 'TIDAK DAPAT DITENTUKAN', 'PATUH', 'DIALIHKAN', 'TIDAK BERLAKU'];

export interface BarisHasil {
	id: string;
	pasal: string;
	kewajiban: string;
	status: Status;
	sanksi: boolean;
	/** kewajiban umum: berlaku untuk setiap Pengendali Data Pribadi */
	umum: boolean;
	belumDijawab: string[];
}

export interface Jejak {
	label: string;
	input?: boolean;
	pasal?: string[];
	keterangan?: string;
	anak?: Jejak[];
}

const K = KB.kode;
export const INDEX_ATURAN: Record<string, Aturan[]> = {};
for (const a of KB.aturan) (INDEX_ATURAN[a.kesimpulan] ??= []).push(a);
export const INDEX_FORM = Object.fromEntries(KB.form.map((q) => [q.id, q]));
export const INDEX_KEWAJIBAN = Object.fromEntries(KB.kewajiban.map((k) => [k.id, k]));
const LABEL = KB.label;

const nilai = (F: Fakta, x: string): Nilai => (Object.hasOwn(F, x) ? F[x] : null);
const tAnd = (v: Nilai[]): Nilai => (v.some((x) => x === false) ? false : v.every((x) => x === true) ? true : null);
const tOr = (v: Nilai[]): Nilai => (v.some((x) => x === true) ? true : v.every((x) => x === false) ? false : null);
const tNot = (x: Nilai): Nilai => (x === null ? null : !x);

export function evaluasi(kond: Kondisi, F: Fakta): Nilai {
	if (typeof kond === 'string') return nilai(F, kond);
	const [op, ...arg] = kond as [string, ...Kondisi[]];
	if (op === 'not') return tNot(evaluasi(arg[0], F));
	return (op === 'all' ? tAnd : tOr)(arg.map((a) => evaluasi(a, F)));
}

export function atom(kond: Kondisi): string[] {
	if (typeof kond === 'string') return [kond];
	return [...new Set(kond.slice(1).flatMap((k) => atom(k)))];
}

export function inferensi(faktaDasar: Fakta): Fakta {
	const F: Fakta = { ...faktaDasar };
	for (let i = 0; i <= KB.aturan.length; i++) {
		const baru: Fakta = {};
		for (const [c, daftar] of Object.entries(INDEX_ATURAN)) baru[c] = tOr(daftar.map((a) => evaluasi(a.kondisi, F)));
		if (Object.entries(baru).every(([c, v]) => Object.hasOwn(F, c) && F[c] === v)) break;
		Object.assign(F, baru);
	}
	return F;
}

export function faktaKurang(fakta: string, F: Fakta, lihat = new Set<string>()): Set<string> {
	if (lihat.has(fakta)) return new Set();
	lihat.add(fakta);
	if (!INDEX_ATURAN[fakta]) return nilai(F, fakta) === null ? new Set([fakta]) : new Set();
	const hasil = new Set<string>();
	for (const a of INDEX_ATURAN[fakta])
		for (const x of atom(a.kondisi)) if (nilai(F, x) === null) for (const y of faktaKurang(x, F, lihat)) hasil.add(y);
	return hasil;
}

/** Jejak penalaran: pohon aturan yang membuat `fakta` bernilai True, beserta pasal sumbernya. */
export function jelaskan(fakta: string, F: Fakta, lihat = new Set<string>()): Jejak[] {
	for (const a of INDEX_ATURAN[fakta] ?? []) {
		if (evaluasi(a.kondisi, F) !== true) continue;
		const anak: Jejak[] = [];
		for (const x of atom(a.kondisi).sort()) {
			if (nilai(F, x) === true && !lihat.has(x)) {
				lihat.add(x);
				const sub = jelaskan(x, F, lihat);
				anak.push(...(sub.length ? sub : [{ label: LABEL[x] ?? x, input: true }]));
			}
		}
		return [{ label: LABEL[fakta] ?? fakta, pasal: a.pasal, keterangan: a.keterangan, anak }];
	}
	return [];
}

export function kunciLengkap(k: string): string {
	const i = k.indexOf(':');
	if (i < 0) return k;
	const sisa = k.slice(i + 1);
	return sisa.startsWith('Ps') ? `${k.slice(0, i)}:${K}/${sisa}` : k;
}

export const opsiLengkap = (v: string[]) => v.map((x) => (String(x).startsWith('Ps') ? `${K}/${x}` : String(x)));

export function normalProfil(profil: Profil | null | undefined): Profil {
	const p: Profil = {};
	for (const [k, v] of Object.entries(profil ?? {})) p[kunciLengkap(k)] = v;
	return p;
}

export function profilKeFakta(profil: Profil): Fakta {
	const p = normalProfil(profil);
	const F: Fakta = { 'konstan:ya': true };
	for (const q of KB.form) {
		const v = p[q.id] ?? null;
		if (q.jenis === 'pilih') {
			const dipilih = v === null ? null : new Set(opsiLengkap(v as string[]));
			for (const [oid] of q.opsi ?? []) F[q.atom.replace('{}', oid)] = dipilih === null ? null : dipilih.has(oid);
		} else if (q.jenis === 'ya_tidak') {
			F[q.atom] = v === true || v === false ? v : null;
		} else {
			F[q.atom] =
				v === null || (v as unknown) === ''
					? null
					: String(v).toLowerCase() === 'belum'
						? false
						: parseFloat(String(v)) <= (q.batas ?? Infinity);
		}
	}
	return F;
}

export function nilaiKepatuhan(profil: Profil): { baris: BarisHasil[]; F: Fakta } {
	const F = inferensi(profilKeFakta(profil));
	const hasil: Record<string, [Status, Set<string>]> = {};
	for (const k of KB.kewajiban) {
		const pem = nilai(F, `pemicu:${k.id}`),
			pen = nilai(F, `penuhi:${k.id}`);
		if (pem === false) hasil[k.id] = ['TIDAK BERLAKU', new Set()];
		else if (pem === null) hasil[k.id] = ['TIDAK DAPAT DITENTUKAN', faktaKurang(`pemicu:${k.id}`, F)];
		else if (pen === true) hasil[k.id] = ['PATUH', new Set()];
		else if (pen === false) hasil[k.id] = ['TIDAK PATUH', new Set()];
		else hasil[k.id] = ['TIDAK DAPAT DITENTUKAN', faktaKurang(`penuhi:${k.id}`, F)];
	}
	for (const [x, pengganti] of Object.entries(KB.pengganti))
		if (hasil[x]?.[0] === 'TIDAK PATUH' && pengganti.some((d) => nilai(F, `pemicu:${d}`) === true))
			hasil[x] = ['DIALIHKAN', new Set()];
	const baris = Object.entries(hasil).map(([id, [status, kurang]]) => {
		const k = INDEX_KEWAJIBAN[id];
		return {
			id,
			pasal: k.pasal,
			kewajiban: 'wajib ' + k.inti.replace(/\s*:\s*$/, ''),
			status,
			sanksi: k.sanksi,
			umum: INDEX_ATURAN[`pemicu:${id}`][0].kondisi === 'konstan:ya',
			belumDijawab: [...new Set([...kurang].map((a) => KB.atom_ke_pertanyaan[a] ?? a))].sort()
		};
	});
	return { baris, F };
}

export function penyebabTidakPatuh(kid: string, F: Fakta): string[] {
	const a = INDEX_ATURAN[`penuhi:${kid}`][0];
	return atom(a.kondisi)
		.sort()
		.filter((x) => nilai(F, x) === false)
		.map((x) => LABEL[x] ?? x);
}

/** Saring jawaban dari luar (file JSON): hanya ID pertanyaan dan ID opsi yang ada di form yang dipakai. */
export function validasiProfil(jawaban: unknown): { bersih: Profil; catatan: string[] } {
	const bersih: Profil = {},
		catatan: string[] = [];
	if (!jawaban || typeof jawaban !== 'object' || Array.isArray(jawaban))
		return { bersih, catatan: ['jawaban harus berupa objek {id_pertanyaan: jawaban}'] };
	for (const [k, v] of Object.entries(jawaban as Record<string, unknown>)) {
		const qid = kunciLengkap(String(k));
		const q = INDEX_FORM[qid];
		if (!q) catatan.push(`${k}: ID pertanyaan tidak ada di form, diabaikan`);
		else if (v === null) bersih[qid] = null;
		else if (q.jenis === 'pilih') {
			const sah = new Set((q.opsi ?? []).map(([o]) => o));
			const diminta = opsiLengkap((Array.isArray(v) ? v : [v]).map(String));
			const asing = diminta.filter((x) => !sah.has(x));
			catatan.push(...asing.map((x) => `${qid}: opsi ${x} tidak ada di form, diabaikan`));
			if (diminta.length && asing.length === diminta.length)
				catatan.push(`${qid}: tidak ada opsi yang sah, jawaban dianggap belum diketahui`);
			else bersih[qid] = diminta.filter((x) => sah.has(x));
		} else if (q.jenis === 'ya_tidak') {
			if (typeof v === 'boolean') bersih[qid] = v;
			else catatan.push(`${qid}: jawaban harus true, false, atau null`);
		} else if (String(v).trim().toLowerCase() === 'belum') bersih[qid] = 'belum';
		else if (Number.isFinite(parseFloat(String(v)))) bersih[qid] = parseFloat(String(v));
		else catatan.push(`${qid}: jawaban harus angka jam atau 'belum'`);
	}
	return { bersih, catatan };
}

export function hitungPerStatus(baris: BarisHasil[]) {
	return Object.fromEntries(STATUS_URUT.map((s) => [s, baris.filter((b) => b.status === s)])) as Record<
		Status,
		BarisHasil[]
	>;
}
