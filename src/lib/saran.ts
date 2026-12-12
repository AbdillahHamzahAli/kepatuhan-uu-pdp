// Saran tindak lanjut untuk kewajiban yang tidak terpenuhi.
// Semua isi diturunkan dari knowledge base (teks kewajiban, aturan F, label atom, pengganti,
// rujukan unit, sanksi); tidak ada teks saran yang ditulis di luar KB.
import { KB, type Kondisi } from './kb';
import { INDEX_ATURAN, INDEX_KEWAJIBAN, atom, type Fakta } from './engine';
import { UNIT } from './pasal';

export interface ButirSaran {
	label: string;
	id: string | null;
}

export interface KelompokKurang {
	/** semua: setiap butir wajib dipenuhi; salah-satu: cukup satu butir */
	jenis: 'semua' | 'salah-satu';
	butir: ButirSaran[];
}

export interface Saran {
	id: string;
	pasal: string;
	/** teks kewajiban persis seperti dalam UU */
	teks: string;
	/** keterangan aturan F: syarat pemenuhan menurut KB */
	syarat: string;
	kurang: KelompokKurang[];
	batasJam: number | null;
	pengganti: { id: string; pasal: string; teks: string }[];
	rujukan: string[];
	sanksi: { sumber: string[]; bentuk: string[] } | null;
	pertanyaan: string[];
}

const nilai = (F: Fakta, x: string) => (Object.hasOwn(F, x) ? F[x] : null);

// Label atom di KB berbentuk `input: “…”` atau `“…”`; ambil isinya saja.
const bersihkan = (s: string) => s.replace(/^input:\s*/, '').replace(/^termasuk\s+/, '').replace(/^“|”$/g, '');
const idSumber = (atom: string) => atom.match(/(UU27-2022\/Ps[^:]*)$/)?.[1] ?? null;

/** Kumpulkan butir input yang membuat kondisi bernilai salah, mengikuti aturan turunan bila perlu. */
function kumpulkan(k: Kondisi, F: Fakta, hasil: KelompokKurang[], lihat: Set<string>) {
	if (typeof k === 'string') {
		if (nilai(F, k) !== false || lihat.has(k)) return;
		lihat.add(k);
		const turunan = INDEX_ATURAN[k];
		if (turunan?.length) for (const a of turunan) kumpulkan(a.kondisi, F, hasil, lihat);
		else if (!k.startsWith('in:penuhi:')) hasil.push({ jenis: 'semua', butir: [{ label: bersihkan(KB.label[k] ?? k), id: idSumber(k) }] });
		return;
	}
	const [op, ...arg] = k as [string, ...Kondisi[]];
	if (op === 'any') {
		// Semua alternatif salah: cukup penuhi salah satunya.
		const butir = arg
			.filter((x): x is string => typeof x === 'string')
			.map((x) => ({ label: bersihkan(KB.label[x] ?? x), id: idSumber(x) }));
		if (butir.length) hasil.push({ jenis: 'salah-satu', butir });
	} else if (op === 'all') for (const x of arg) kumpulkan(x, F, hasil, lihat);
}

/** Gabungkan butir tunggal "semua" yang berurutan menjadi satu kelompok. */
function rapikan(kel: KelompokKurang[]): KelompokKurang[] {
	const out: KelompokKurang[] = [];
	for (const k of kel) {
		const akhir = out.at(-1);
		if (k.jenis === 'semua' && akhir?.jenis === 'semua') akhir.butir.push(...k.butir);
		else out.push({ ...k, butir: [...k.butir] });
	}
	return out;
}

function pertanyaanDari(k: Kondisi, lihat = new Set<string>()): string[] {
	return atom(k).flatMap((x) => {
		if (lihat.has(x)) return [];
		lihat.add(x);
		const q = KB.atom_ke_pertanyaan[x];
		if (q) return [q];
		return (INDEX_ATURAN[x] ?? []).flatMap((a) => pertanyaanDari(a.kondisi, lihat));
	});
}

export function saranUntuk(kid: string, F: Fakta): Saran {
	const k = INDEX_KEWAJIBAN[kid];
	const aturanF = INDEX_ATURAN[`penuhi:${kid}`]?.[0];
	const kurang: KelompokKurang[] = [];
	if (aturanF) kumpulkan(aturanF.kondisi, F, kurang, new Set());
	return {
		id: kid,
		pasal: k.pasal,
		teks: k.teks,
		syarat: aturanF?.keterangan ?? '',
		kurang: rapikan(kurang),
		batasJam: k.jam,
		pengganti: (KB.pengganti[kid] ?? []).map((d) => ({ id: d, pasal: INDEX_KEWAJIBAN[d].pasal, teks: INDEX_KEWAJIBAN[d].teks })),
		rujukan: UNIT[kid]?.rujukan ?? [],
		sanksi: k.sanksi ? { sumber: KB.sanksi.sumber, bentuk: KB.sanksi.bentuk } : null,
		pertanyaan: aturanF ? [...new Set(pertanyaanDari(aturanF.kondisi))] : []
	};
}
