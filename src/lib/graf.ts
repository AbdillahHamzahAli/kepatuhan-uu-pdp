// Graf rujukan antarpasal dari `unit.rujukan`: sisi A → B berarti teks Pasal A menyebut Pasal B
// (mis. "sebagaimana dimaksud dalam Pasal B"). Rujukan di dalam pasal yang sama tidak digambar.
import { KB } from './kb';
import { labelId } from './pasal';

export interface Simpul {
	id: string;
	label: string;
	bab: string | null;
	kewajiban: boolean;
	keluar: number;
	masuk: number;
}

export interface Sisi {
	dari: string;
	ke: string;
	/** pasangan ayat penyebab sisi ini, untuk panel detail */
	rincian: { dari: string; ke: string }[];
}

const pasalDari = (id: string) => id.split('/').slice(0, 2).join('/');

const sisiMap = new Map<string, Sisi>();
for (const u of KB.unit)
	for (const r of u.rujukan) {
		const a = pasalDari(u.id);
		const b = pasalDari(r);
		if (a === b) continue;
		const k = `${a}>${b}`;
		let s = sisiMap.get(k);
		if (!s) sisiMap.set(k, (s = { dari: a, ke: b, rincian: [] }));
		s.rincian.push({ dari: u.id, ke: r });
	}

export const SISI = [...sisiMap.values()];

const dinilai = new Set(KB.kewajiban.map((k) => pasalDari(k.id)));
const babPasal = new Map(KB.unit.map((u) => [pasalDari(u.id), u.bab]));

export const SIMPUL: Simpul[] = [...new Set(SISI.flatMap((s) => [s.dari, s.ke]))]
	.map((id) => ({
		id,
		label: labelId(id),
		bab: babPasal.get(id) ?? null,
		kewajiban: dinilai.has(id),
		keluar: SISI.filter((s) => s.dari === id).length,
		masuk: SISI.filter((s) => s.ke === id).length
	}))
	.sort((a, b) => Number(a.id.split('Ps')[1]) - Number(b.id.split('Ps')[1]));
