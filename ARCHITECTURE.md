# ARCHITECTURE — ASTRA NUSANTARA

Versi: 1.0  
Tanggal: 2026-11-28  
Status: Dokumen arsitektur implementasi (terverifikasi)

## 1. Prinsip arsitektur

1. **Offline-first.** Semua pengetahuan inti dibundle sebagai seed data dan disimpan di IndexedDB. Aplikasi tidak bergantung pada cloud berbayar.
2. **Tradisi, bukan fakta ilmiah.** Seluruh interpretasi weton, zodiak, shio, horoskop, dan kecocokan diberi label budaya/kepercayaan/hiburan.
3. **Algoritma dapat diverifikasi.** Perhitungan kalender memakai referensi publik yang dapat diaudit, bukan hafalan tanggal.
4. **Data tidak dikarang.** Jika suatu interpretasi atau referensi belum tersedia, aplikasi menyimpannya sebagai `unverified` dan menyediakan jalur import/validasi.
5. **Modular.** Setiap modul (weton, zodiak Barat, shio, kalender, AI, admin) berdiri sendiri tetapi memakai layanan inti yang sama: date engine, database, search, citation.

## 2. Stack teknologi

| Lapisan | Pilihan | Alasan |
|---|---|---|
| UI | React 18 + TypeScript + Vite | Ringan, cepat, ekosistem mature |
| Styling | Tailwind CSS 3 + komponen shadcn-style | Konsisten, responsive, mudah dipakai di IFP |
| Routing | React Router 6 | Navigasi desktop & mobile |
| State | Zustand + React Query-style hooks lokal | State ringan tanpa server |
| Database | IndexedDB via Dexie | Offline, kuota besar, transaksi |
| Kalender Jawa | Port algoritma Beauducel (BSD-3) + tabel kurup | Referensi paper Karjanto & Beauducel (2020) |
| Kalender Tiongkok | `lunar-javascript` (MIT) | Imlek, BaZi, gan-zhi, shio, elemen |
| Astronomi | `astronomy-engine` (MIT) | Posisi planet, bukan data acak |
| Zona waktu | `Intl.DateTimeFormat` IANA | Tanpa API eksternal |
| Grafik | Recharts | Diagram neptu, radar karakter, matriks |
| PDF | jsPDF + html2canvas | Export laporan lokal |
| Ikon | lucide-react | Ikon konsisten, bukan emoji |
| PWA | Manifest + service worker manual | Offline tanpa dependency build tambahan |
| Testing | Vitest + Playwright | Unit test algoritma + e2e desktop/mobile/IFP |

## 3. Struktur folder

```text
.
├── ARCHITECTURE.md
├── DATABASE_SCHEMA.md
├── DATA_SOURCES.md
├── ROADMAP.md
├── README.md
├── public/
│   ├── manifest.webmanifest
│   ├── sw.js
│   └── icons/
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── types/
    ├── lib/
    │   ├── calendar/       # gregorian, javanese, cycles, chinese
    │   ├── astro/          # birth chart, zodiac astronomi
    │   ├── compatibility/  # weton, western, chinese
    │   ├── data/           # seed data + konten ensiklopedia
    │   ├── db/             # Dexie schema, seed, repo, backup, import
    │   ├── ai/             # provider client, context, crypto
    │   └── utils/          # date, pdf, search, text
    ├── components/
    │   ├── layout/
    │   ├── ui/
    │   └── charts/
    ├── pages/
    └── tests/
```

## 4. Alur data

```text
Sumber (registry)
   ↓ impor manual / JSON / CSV / Markdown / RSS (best-effort)
Data Processing: normalisasi → deduplikasi → topik → metadata
   ↓
Data Validation: minimal 2 sumber untuk klaim penting → flag konflik → status
   ↓
Dexie (IndexedDB) → UI / Search / AI context / Export
```

Audit log dicatat untuk setiap perubahan admin, impor, dan validasi.

## 5. Kalender & kalkulator

### 5.1 Weton Jawa

- Epoch: `8 Juli 1633 CE = 1 Sura 1555 AJ`, mengikuti Beauducel.
- Saptawara dan pasaran dihitung dari congruensi yang dipublikasikan di Karjanto & Beauducel (2020).
- Wuku: siklus 210 hari dengan index terverifikasi dari sumber yang sama.
- Wulan/Taun/Windu/Lambang/Kurup: tabel panjang bulan per kurup dari implementasi Beauducel; tanggal setelah `25 Agustus 2052` ditandai **speculative**.
- Pancawara, Sadwara, Hastawara, Dasawara: siklus 5/6/8/10 hari dengan naming dari literatur kalender Jawa/Bali.

### 5.2 Zodiak Barat

- Batas tanggal memakai konvensi tropikal umum (Aries ~21 Maret, dll.).
- Aplikasi menyimpan konvensi ini sebagai metadata dan memberi catatan bahwa batas dapat berubah menurut ephemeris/definisi tertentu.
- Untuk Birth Chart, batas ditentukan dari longitude ekliptika Matahari yang dihitung `astronomy-engine`, bukan tanggal hafalan.

### 5.3 Shio & BaZi

- Shio ditentukan dari **tanggal Imlek**, bukan tahun Gregorian.
- `lunar-javascript` dipakai untuk konversi Masehi ↔ Imlek, gan-zhi, dan empat pilar BaZi.
- Elemen shio tahunan diambil dari gan tahun; BaZi tidak disederhanakan menjadi shio tahunan saja.

### 5.4 Birth Chart

- Input: tanggal, jam, kota/negara atau koordinat + IANA timezone.
- Planet: `GeoVector` + `Ecliptic` dari `astronomy-engine`.
- Ascendant: sudut ekliptika timur di horizon dengan GAST (`SiderealTime`) dan obliquitas nyata (`e_tilt().tobl`).
- Houses: sistem **Placidus** dengan fallback **Equal House** untuk lintang ekstrem; sistem dicatat di hasil.
- Jika jam tidak ada: Moon/ASC/house ditandai tidak pasti; planet lambat dihitung pada 12:00 waktu setempat dengan label `approximate`.

## 6. Keamanan & privasi

- Data profil bersifat lokal; opsi `localOnly` tersedia.
- API key AI dienkripsi AES-GCM dengan `CryptoKey` non-extractable yang disimpan di IndexedDB; UI menyamarkan kunci.
- Tidak ada telemetri bawaan.
- Role admin adalah kontrol UI lokal, bukan autentikasi jaringan; dokumentasi menyatakan keterbatasannya.

## 7. Render UI

- Desktop: sidebar tetap + konten dua kolom.
- Tablet: sidebar ringkas.
- Smartphone: bottom navigation + stack card.
- IFP: mode density besar via preferensi, target sentuh minimal 44px.
- Dark/light theme via `data-theme` pada `<html>`.

## 8. Tahap implementasi

Lihat `ROADMAP.md`. Setiap tahap menghasilkan fitur yang dapat diuji, bukan mockup.

## 9. Status verifikasi

- 47 test Vitest lulus pada 8 file pengujian.
- 54 test e2e Playwright lulus, 3 dilewati sesuai desain; cakupan desktop, mobile, dan IFP.
- TypeScript dan build produksi bersih.
- Uji offline dilakukan terhadap `vite preview` (bukan server dev) agar service worker meng-cache bundle produksi.

## 10. Keterbatasan yang disengaja

- Tidak ada backend atau autentikasi jaringan; peran admin adalah kontrol UI lokal.
- Tidak ada klaim ilmiah atau prediksi pasti; semua interpretasi bertanda tradisi/kepercayaan/hiburan.
- Kalender Jawa hanya terdefinisi sampai 25 Agustus 2052; setelah itu hasil ditandai `speculative`.
- Shio mengikuti Imlek; tanggal sebelum rentang dukungan `lunar-javascript` ditolak atau diberi status belum terverifikasi.
- Jam lahir yang kosong membuat ASC, rumah, dan Bulan ditandai tidak pasti.
- Diagram horoskop yang belum memiliki sumber terverifikasi tetap berstatus lokal/perlu peninjauan, bukan ramalan pihak ketiga.
- Akuisisi data otomatis dari internet tidak diimplementasikan di browser; engine menyediakan import dan validasi hasil dari proses eksternal yang patuh robots.txt/ToS/lisensi.
