# ROADMAP — ASTRA NUSANTARA

Setiap tahap menghasilkan artefak yang dapat diuji. Tidak ada tahap yang hanya mockup.

## Tahap 1 — Arsitektur & desain UI ✅
- Dokumen ARCHITECTURE, DATABASE_SCHEMA, DATA_SOURCES, ROADMAP.
- Strukturfolder, design token dark navy/gold/ungu, komponen UI dasar.
- App shell: sidebar desktop, bottom nav mobile, search global, theme toggle.

## Tahap 2 — Database & sistem kalender ✅
- Dexie schema 29 collection + seed pipeline.
- Gregorian utils, Javanese calendar engine, cycle engine, Chinese calendar adapter.
- Unit test epoch, kabisat, lintas tahun, batas hari.

## Tahap 3 — Kalkulator weton ✅
- Input nama/tanggal/waktu lahir.
- Output hari, pasaran, neptu, wuku, wulan, taun, windu, lambang, kurup, dina mulya.
- Visual: kartu identitas, diagram neptu, grafik karakter.

## Tahap 4 — Ensiklopedia weton ✅
- 7 hari + 5 pasaran + 35 kombinasi.
- Halaman detail dengan variasi interpretasi & status verifikasi.

## Tahap 5 — Kecocokan weton ✅
- Metode mod 8 (Pegat…Pesthi) dan mod 7 (Wasesa Segara…).
- Perbandingan metode, catatan bukan penentu hubungan.

## Tahap 6 — Western Zodiac ✅
- 12 zodiak dengan detail lengkap, wheel interaktif, matriks kompatibilitas.
- Konvensi tanggal didokumentasikan.

## Tahap 7 — Chinese Zodiac & Wu Xing ✅
- 12 shio, gan-zhi, tanggal Imlek, elemen tahunan, BaZi empat pilar.
- San He, Liu He, clash, harm; matriks 12×12.

## Tahap 8 — Compatibility Engine tiga sistem ✅
- Satu input tanggal → profil weton + zodiak + shio.
- Persamaan/perbedaan, ringkasan budaya personal, export PDF.

## Tahap 9 — Astrologi lanjutan ✅
- Birth chart dengan astronomy-engine, Asc/Placidus, zona waktu IANA.
- Horoscope harian/mingguan/bulanan/tahunan dengan status sumber lokal.

## Tahap 10 — Knowledge Base & Data Research Engine ✅
- 12 kategori artikel, pencarian global, filter.
- Source registry, import/export, validasi, conflict log.

## Tahap 11 — Astra AI ✅
- Provider Gemini / OpenAI-compatible / Ollama.
- Enkripsi API key, konteks dari database lokal, referensi jawaban, fallback pencarian.

## Tahap 12 — Admin Dashboard ✅
- Statistik, manajemen artikel/interpretasi/kalender/ramalan/ilustrasi.
- Role lokal, backup/restore, audit log.

## Tahap 13 — PWA, personal, testing ✅
- Manifest, service worker, offline shell.
- My Profile, favorit, riwayat, bagikan kartu, PDF.
- Quiz, random knowledge, compare profiles.
- Vitest untuk algoritma; playbook Playwright untuk desktop/mobile/IFP.

## Status saat ini
Semua tahap di atas diimplementasikan dalam satu basis kode. Fitur yang bergantung pada data eksternal (misalnya ramalan dari pihak ketiga) tetap tersedia sebagai mekanisme import, bukan data palsu.

### Verifikasi terakhir (2026-11-28)
- `npm run test` — 8 file / 47 test Vitest lulus (algoritma Jawa, Imlek/BaZi, zodiak, birth chart, kecocokan, integritas data, database).
- `npm run typecheck` — TypeScript clean.
- `npm run build` — produksi Vite berhasil.
- `npm run test:e2e` — 54 test lulus, 3 dilewati sesuai desain (navigasi bawah hanya ponsel; mode sentuhan besar hanya layar lebar) pada proyek desktop, mobile, dan IFP. Playwright menjalankan build produksi + `vite preview` agar uji offline memakai bundle nyata.
- Offline reload terverifikasi setelah service worker aktif dan aset bundle ter-cache.
- Tidak ada REST server wajib; seluruh data berada di perangkat. Import lintas-origin tetap memerlukan backend/ETL terpisah bila sumber menerapkan CORS.
