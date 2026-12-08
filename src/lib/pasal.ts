// Akses teks pasal: cari unit dari ID atau label, rujukan balik, dan pencarian kata kunci.
import { KB, type Unit } from './kb';

export const UNIT: Record<string, Unit> = Object.fromEntries(KB.unit.map((u) => [u.id, u]));
const UNIT_LABEL: Record<string, Unit> = Object.fromEntries(KB.unit.map((u) => [u.label, u]));

export interface Sorotan {
	units: Unit[];
	huruf?: string;
	judul: string;
}

/** ID unit (UU27-2022/Ps34/Ay1), ID butir (…/a), atau ID pasal yang punya ayat (UU27-2022/Ps34). */
export function unitDariId(id: string): Sorotan | null {
	if (UNIT[id]) return { units: [UNIT[id]], judul: UNIT[id].label };
	const m = id.match(/^(.*)\/([a-z])$/);
	if (m && UNIT[m[1]]) return { units: [UNIT[m[1]]], huruf: m[2], judul: `${UNIT[m[1]].label} huruf ${m[2]}` };
	const anak = KB.unit.filter((u) => u.id.startsWith(id + '/'));
	return anak.length ? { units: anak, judul: labelId(id) } : null;
}

/** Label seperti "Pasal 34 ayat 1" atau "Pasal 4 ayat 2 huruf a". */
export function unitDariLabel(label: string): Sorotan | null {
	const m = label.match(/^(.*?)(?: huruf ([a-z]))?$/);
	if (!m) return null;
	const u = UNIT_LABEL[m[1]];
	if (u) return { units: [u], huruf: m[2], judul: label };
	const anak = KB.unit.filter((x) => x.label.startsWith(m[1] + ' ayat '));
	return anak.length ? { units: anak, judul: label } : null;
}

export function labelId(id: string): string {
	return id.split('/').slice(1).join('/').replace('Ps', 'Pasal ').replace('/Ay', ' ayat ').replace('/', ' huruf ');
}

export const DIRUJUK: Record<string, Set<string>> = {};
for (const u of KB.unit)
	for (const r of u.rujukan) {
		const t = unitDariId(r);
		for (const x of t?.units ?? []) if (x.id !== u.id) (DIRUJUK[x.id] ??= new Set()).add(u.id);
	}

export const norm = (s: string) =>
	s
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/\s+/g, ' ')
		.trim();

export const teksLengkap = (u: Unit) => u.teks + (u.butir.length ? ' ' + u.butir.map((b) => `${b.huruf}. ${b.teks}`).join(' ') : '');

const KATA_UMUM = new Set(
	'yang dan atau untuk dengan dalam pada dari apa apakah saja pasal ayat data pribadi wajib kami saya'.split(' ')
);

/** Skor unit menurut jumlah kata kunci yang muncul di awal kata, seperti `cari_pasal` di notebook. */
export function cariPasal(kataKunci: string, maks = 8) {
	const token = norm(kataKunci)
		.split(/[^0-9a-z]+/)
		.filter((t) => t.length > 2 && !KATA_UMUM.has(t));
	if (!token.length) return [];
	const pola = token.map((t) => new RegExp(`(^|[^0-9a-z/])${t}`));
	return KB.unit
		.map((u) => ({ u, skor: pola.filter((p) => p.test(norm(teksLengkap(u)))).length }))
		.filter((x) => x.skor > 0)
		.sort((a, b) => b.skor - a.skor)
		.slice(0, maks)
		.map(({ u }) => ({ id: u.id, pasal: u.label, teks: teksLengkap(u).slice(0, 300) }));
}
