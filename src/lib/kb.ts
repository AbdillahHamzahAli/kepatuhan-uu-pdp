// Knowledge base hasil pipeline notebook (bagian 4.5 menulis web/kb.js).
// File itu dibaca sebagai teks lalu di-parse, sehingga bisa dipakai di browser dan di server.
import raw from '../../kb.js?raw';

export type Kondisi = string | KondisiMajemuk;
/** ["all" | "any" | "not", ...kondisi] */
export interface KondisiMajemuk extends Array<Kondisi> {}
export type Jawaban = string[] | boolean | number | 'belum' | null;
export type Profil = Record<string, Jawaban>;

export type Status = 'TIDAK PATUH' | 'TIDAK DAPAT DITENTUKAN' | 'PATUH' | 'DIALIHKAN' | 'TIDAK BERLAKU';

export interface Pertanyaan {
	id: string;
	jenis: 'pilih' | 'ya_tidak' | 'jam';
	teks: string;
	opsi?: [string, string][];
	atom: string;
	peran: 'data' | 'pemicu' | 'pemenuhan';
	sumber: string;
	konteks?: string;
	batas?: number;
}

export interface Aturan {
	id: string;
	kesimpulan: string;
	kondisi: Kondisi;
	pasal: string[];
	keterangan: string;
}

export interface Kewajiban {
	id: string;
	pasal: string;
	inti: string;
	sanksi: boolean;
	jam: number | null;
	teks: string;
}

export interface Unit {
	id: string;
	label: string;
	bab: string | null;
	kategori: string[];
	teks: string;
	butir: { huruf: string; teks: string }[];
	rujukan: string[];
}

export interface Kelas {
	id: string;
	pasal: string;
	nama: string;
	induk: string | null;
	instance: { id: string; label: string; dari_kelas: string | null }[];
}

export interface TestCase {
	id: string;
	deskripsi: string;
	kewajiban: string;
	diharapkan: Status;
	profil: Profil;
	aktual_python: Status;
}

export interface KnowledgeBase {
	kode: string;
	judul: string;
	form: Pertanyaan[];
	aturan: Aturan[];
	label: Record<string, string>;
	atom_ke_pertanyaan: Record<string, string>;
	kewajiban: Kewajiban[];
	pengganti: Record<string, string[]>;
	sanksi: { sumber: string[]; bentuk: string[]; denda: string[] };
	profil_dasar: Profil;
	startup: { nama: string; profil: Profil; hasil_python: Record<string, Status> }[];
	test: TestCase[];
	unit: Unit[];
	definisi: { istilah: string; singkatan: string; definisi: string; sumber: string }[];
	kelas: Kelas[];
	cakupan: {
		fakta_domain: number;
		per_jenis: Record<string, number>;
		kelas: number;
		kewajiban_dinilai: number;
		aturan: number;
		pertanyaan: number;
		triple_rdf: number;
		unit: number;
	};
}

export const KB: KnowledgeBase = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
