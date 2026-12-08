import type { Status } from './kb';

export const NAMA_STATUS: Record<Status, string> = {
	'TIDAK PATUH': 'Tidak patuh',
	'TIDAK DAPAT DITENTUKAN': 'Belum dapat ditentukan',
	PATUH: 'Patuh',
	DIALIHKAN: 'Dialihkan',
	'TIDAK BERLAKU': 'Tidak berlaku'
};

/** Kelas warna Tailwind per status. Warnanya didefinisikan di layout.css (--color-st-*). */
export const WARNA_STATUS: Record<Status, { teks: string; latar: string; titik: string; garis: string }> = {
	'TIDAK PATUH': { teks: 'text-st-tp', latar: 'bg-st-tp/10', titik: 'bg-st-tp', garis: 'border-st-tp/40' },
	'TIDAK DAPAT DITENTUKAN': { teks: 'text-st-td', latar: 'bg-st-td/15', titik: 'bg-st-td', garis: 'border-st-td/50' },
	PATUH: { teks: 'text-st-pa', latar: 'bg-st-pa/10', titik: 'bg-st-pa', garis: 'border-st-pa/40' },
	DIALIHKAN: { teks: 'text-st-da', latar: 'bg-st-da/10', titik: 'bg-st-da', garis: 'border-st-da/40' },
	'TIDAK BERLAKU': { teks: 'text-muted-foreground', latar: 'bg-muted', titik: 'bg-st-tb', garis: 'border-border' }
};
