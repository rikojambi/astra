# ASTRA NUSANTARA

Ensiklopedia digital dan kalkulator budaya untuk **Weton Jawa**, **Zodiak Barat**, dan **Shio Tiongkok**. Berjalan sepenuhnya lokal/offline dengan IndexedDB; tidak memerlukan akun, cloud berbayar, atau API eksternal untuk fungsi inti.

> Seluruh interpretasi disajikan sebagai tradisi, kepercayaan, atau hiburan — bukan fakta ilmiah, bukan penentu nasib, dan bukan jaminan keberhasilan hubungan.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` (atau port yang ditampilkan Vite).

Build dan jalankan hasil produksi:

```bash
npm run build
npm run preview
```

Build produksi adalah mode yang dipakai untuk menguji PWA/offline karena service worker meng-cache bundle nyata.

## Pengujian

```bash
npm run test          # Vitest: algoritma + integritas data + database
npm run typecheck     # TypeScript
npm run test:e2e      # Playwright: desktop + mobile + IFP (build + preview otomatis)
```

Instal browser Playwright sekali jika belum ada:

```bash
npm run playwright:install
```

Hasil verifikasi terakhir: **47 test Vitest** dan **54 test e2e** lulus; 3 test e2e dilewati sesuai desain (navigasi bawah hanya untuk ponsel, mode sentuhan besar hanya untuk layar lebar).

## Fitur utama

- Kalkulator weton dengan hari/pasaran/neptu/wuku/wulan/taun/windu/lambang/kurup, termasuk penanda `speculative` setelah 25 Agustus 2052.
- Ensiklopedia 35 kombinasi weton dan halaman detail dengan status sumber.
- Kecocokan berbasis metode terdokumentasi (mod 8 dan mod 7), perbandingan weton/zodiak/shio, dan disclaimer hubungan nyata.
- Zodiak Barat: wheel interaktif, profil lengkap, matriks, dan konvensi tanggal.
- Shio & Wu Xing: Imlek, gan-zhi, BaZi empat pilar, siklus produksi/kontrol, matriks 12×12.
- Birth chart astronomis dengan `astronomy-engine` (Placidus + fallback Equal House), zona waktu IANA, dan label ketidakpastian bila jam lahir kosong.
- Kalender Masehi/Jawa/Imlek dengan konversi dua arah bila algoritma tersedia.
- Knowledge base, pencarian global `Ctrl/Cmd+K`, kuis budaya, dan artikel bersumber.
- Data Research & Import Engine: source registry, CSV/JSON/Markdown/manual/bulk, validasi, konflik, dan riwayat impor.
- Dashboard admin lokal: CRUD, backup/restore JSON, audit log, dan validasi data.
- Astra AI: Gemini / OpenAI-compatible / Ollama dengan API key terenkripsi, konteks lokal, dan fallback pencarian tanpa jaringan.
- My Profile: profil lokal, favorit, riwayat, kartu bagikan PNG, dan laporan PDF.
- PWA dengan manifest, ikon, dan service worker cache-first untuk aset.

## Dokumen

- `ARCHITECTURE.md` — arsitektur, stack, alur data, status verifikasi, dan keterbatasan.
- `DATABASE_SCHEMA.md` — 29 collection Dexie, indeks, relasi, backup, dan batasan.
- `DATA_SOURCES.md` — sumber algoritma/konten, lisensi, metode terverifikasi, dan batasan akuisisi.
- `ROADMAP.md` — 13 tahap implementasi beserta hasil pengujian terakhir.

## Keterbatasan penting

- Role admin adalah kontrol UI lokal, bukan autentikasi jaringan.
- Tidak ada REST server wajib; pengambilan data lintas-origin di browser tunduk pada CORS. Gunakan backend/ETL terpisah yang mematuhi robots.txt, ToS, lisensi, atribusi, dan rate limit.
- Kalender Jawa terdefinisi hanya sampai 25 Agustus 2052; setelah itu hasil ditandai spekulatif.
- Shio ditentukan dari Imlek, bukan 1 Januari.
- Ramalan/horoskop pihak ketiga tidak disertakan sebagai data bawaan; tersedia hanya melalui mekanisme import dengan status sumber.
- Tidak ada klaim ilmiah atau prediksi kepastian.

## Lisensi kode

Kode aplikasi dibuat untuk proyek ini. Dependensi pihak ketiga memakai lisensi masing-masing; ringkasan dan atribusi sumber tercantum di `DATA_SOURCES.md`.
