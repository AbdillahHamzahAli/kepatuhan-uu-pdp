# Website Cek Kepatuhan UU PDP

Antarmuka web untuk sistem berbasis pengetahuan UU 27/2022 tentang Pelindungan Data Pribadi.
Dibangun dengan SvelteKit, Vite, TypeScript, Tailwind CSS, dan shadcn-svelte.

## Halaman

| Halaman | Isi |
|---|---|
| `/penilaian` | Kuesioner bertahap: satu langkah profil pemrosesan data, lalu satu langkah per pasal. Pertanyaan pemenuhan untuk kewajiban yang tidak berlaku disembunyikan otomatis. |
| `/hasil` | Laporan kepatuhan: status 38 kewajiban, penyebab tidak patuh, jejak penalaran, pertanyaan yang belum dijawab, potensi sanksi. Bisa dicetak atau disimpan sebagai PDF. |
| `/pasal` | Teks UU hasil text processing, pencarian, filter kategori norma, rujukan silang, definisi Pasal 1. |
| `/basis` | Cakupan knowledge base, kelas dan instance, 81 aturan beserta kondisi formalnya. |
| `/validasi` | Test cases, perbandingan mesin TypeScript dengan Python, batasan sistem. |

## Menjalankan

```sh
cd web
npm install
npm run dev          # http://localhost:5173
```

Produksi:

```sh
npm run build
npm start            # node build
```

## Struktur

```
kb.js                     knowledge base, diekspor notebook bagian 4.5 (jangan diedit manual)
src/lib/kb.ts             tipe data dan pemuatan kb.js
src/lib/engine.ts         mesin inferensi forward chaining tiga nilai (port dari notebook Fase 3)
src/lib/kuesioner.ts      pembagian pertanyaan menjadi langkah wizard
src/lib/pasal.ts          akses teks pasal, rujukan balik, pencarian
src/lib/components/ui     komponen shadcn-svelte
src/lib/components/app    komponen aplikasi
```
