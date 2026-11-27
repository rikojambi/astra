# DATA SOURCES — ASTRA NUSANTARA

Dokumen ini merangkum sumber yang dipakai untuk algoritma dan konten. Semua konten tradisional ditandai sebagai **kepercayaan/tradisi/hiburan**, bukan fakta ilmiah.

## 1. Sumber algoritma kalender Jawa

| Sumber | URL | Lisensi / ketentuan | Penggunaan |
|---|---|---|---|
| Karjanto & Beauducel, *An Ethnoarithmetic Excursion into the Javanese Calendar* (2020) | https://arxiv.org/abs/2012.10064 | CC BY-SA 4.0 | Congruensi saptawara/pasaran, siklus wuku, windu, kurup, epoch 8 Juli 1633 |
| Implementasi Beauducel `weton.m` | https://github.com/beaudu/weton | BSD-3-Clause | Port tabel panjang wulan per kurup, indeks wuku, dina mulya |
| Museum Sonobudoyo Yogyakarta — Kalender Sultan Agungan | https://sonobudoyo.jogjaprov.go.id/en/tulisan/read/kalender-sultan-agungan-ketika-waktu-jawa-bertemu-dengan-tradisi-islam | Sumber institusi; gunakan ringkasan & atribusi | Sejarah reformasi Sultan Agung, daftar bulan, windu, kurup |
| IOP Conf. Ser. *On The Javanese Ethnoastronomy* (2019) | https://iopscience.iop.org/article/10.1088/1742-6596/1179/1/012159/pdf | Artikel akademik; kutip terbatas | Nama Sadwara/Pancawara/Saptawara pada prasasti |
| Kalenderworld — Javanese calendar | http://world.clndr.org/calendars/Javanese-calendar | Referensi umum | Daftar siklus 1–10 hari (Dwiwara … Dasawara) |
| Wikipedia — Pawukon calendar | https://en.wikipedia.org/wiki/Pawukon_calendar | CC BY-SA 4.0 | Urip Pancawara/Saptawara/Dasawara dan aturan hari sisipan siklus 4/8/9 hari |
| iCalendars — The Balinese calendar | https://icalendars.net/calendar-saga/calendars/balinese | Sumber edukatif; ringkasan dengan atribusi | Dua hari Kala sisipan pada awal wuku ke-11 (Dungullan), empat hari Dangu pada awal siklus |
| HandWiki — Old Javanese calendar | https://handwiki.org/wiki/Astronomy:Old_Javanese_calendar | CC BY-SA (halaman turunan Wikipedia), ringkasan dengan atribusi | Jangkar wuku Sinta hari 1 = Minggu / Tunglé / Pahing |

Aturan siklus yang sudah diuji: Sadwara berjalan biasa (Sinta hari 1 = Tungle); Astawara menyisipkan dua hari Kala di awal Dungullan (wuku ke-11) sehingga tiga hari Kala berturut-turut pada posisi 70–72; Sangawara memiliki empat hari Dangu berturut-turut pada posisi 0–3; Dasawara dihitung dari `urip(Pancawara) + urip(Saptawara) + 1`, dikurangi 10 bila melebihi 10, lalu dicocokkan ke urip Dasawara.

**Batasan:** Implementasi Beauducel menyatakan kalender terdefinisi hingga 25 Agustus 2052 (ujung kurup). Aplikasi menandai tanggal setelah itu sebagai `speculative`.

## 2. Sumber kecocokan weton

| Sumber | URL | Catatan |
|---|---|---|
| Detik Jateng (2024), mengutip *Mutiara di Balik Tata Cara Pengantin Jawa* (Pusat Bahasa Depdiknas, 2002) | https://www.detik.com/jateng/budaya/d-7280116/primbon-jodoh-cara-menghitung-neptu-dan-makna-untuk-pernikahan | Metode pembagi 4/5/7/8 dan wacana pakar |
| Primbon.com — Ramalan Weton Jodoh | https://www.primbon.com/ramalan_jodoh.htm | Metode pembagi 7: Wasesa Segara … Lebu Ketiup Angin |
| Intisari Grid (2022) | https://intisari.grid.id/read/033354418/cara-menghitung-weton-jodoh-anda-bisa-cek-kecocokan-pasangan-anda | Daftar kategori Pegat…Pesthi berdasarkan jumlah neptu (mod 8) |
| Suara.com (2025) | https://www.suara.com/lifestyle/2025/05/15/063007/cara-hitung-weton-jodoh-primbon-jawa-untuk-menilai-kecocokan-pasangan | Ringkasan aturan mod 8 dan 7 |

Metode yang diimplementasikan:
1. **Pegat–Pesthi (mod 8)** — tujuh/ delapan kategori dari total neptu pasangan.
2. **Wasesa Segara (mod 7)** — tujuh kategori dari sisa pembagian 7.
3. **Tabel pasangan neptu 1–9** — hanya ditampilkan sebagai referensi jika sumber sudah diimpor & terverifikasi.

Metode lain yang diminta pengguna (Ratu, Topo, Tinari, Padu, Sujanan, Pesthi) adalah kategori dalam mod 8, bukan rumus terpisah; aplikasi menyajikannya demikian agar tidak mengarang rumus.

## 3. Kalender Tiongkok & BaZi

| Sumber | URL | Lisensi | Penggunaan |
|---|---|---|---|
| `lunar-javascript` (6tail) | https://github.com/6tail/lunar-javascript | MIT | Konversi Imlek, gan-zhi, shio, elemen, BaZi, festival |
| Dokumentasi API 6tail | https://6tail.cn/calendar/api.html | Dokumentasi proyek | Referensi method `Solar`, `Lunar`, `getBaZi()` |

Shio tidak pernah dihitung hanya dari tahun Gregorian. Contoh uji: 1 Januari 2023 masih shio Macan karena Imlek 22 Januari 2023.

## 4. Astrologi Barat & Birth Chart

| Sumber | URL | Lisensi | Penggunaan |
|---|---|---|---|
| `astronomy-engine` (Don Cross) | https://github.com/cosinekitty/astronomy | MIT | Posisi ekliptika Sun–Pluto, GAST, dan obliquitas nyata |
| Astro.com — Placidus house system | https://www.astro.com/astrology/in_house_e.htm | Dokumentasi edukatif | Definisi sistem rumah dan batas lintang |
| zodiacally-ephemeris — `houses.js` | https://raw.githubusercontent.com/Kululenko/zodiacally-ephemeris/main/houses.js | source-available; rumus matematika saja, kode tidak disalin | Pemeriksaan independen rumus iteratif dan urutan cusp Placidus |
| APIVerve — Birth Chart API documentation | https://docs.apiverve.com/ref/birthchart | Dokumentasi publik; angka contoh dengan atribusi | Chart kontrol New York 1990-06-15 14:30 EDT (ASC 193.6954°, MC 105.9221°) |
| natal-chart.org — contoh chart kontrol | https://natal-chart.org/ | Halaman publik; angka dengan atribusi | Pemeriksaan silang ASC/MC/cusp 2 dan posisi planet |
| Encyclopaedia Britannica — zodiac/astrology | https://www.britannica.com/topic/zodiac | Ringkasan dengan atribusi | Sejarah & konvensi zodiak tropikal |

Placidus dihitung dari trisemi-arc harian/nocturnal dengan `cos(H0) = -tan(φ)·tan(δ)` dan `tan(δ) = tan(ε)·sin(α)`. Di luar `|φ| ≥ 90° − ε` sistem diganti ke Equal House. ASC/MC memakai GAST dan obliquitas nyata dari `astronomy-engine`. Test `birthChart.test.ts` mengunci chart kontrol dengan toleransi 0,05°.

Astrologi adalah sistem kepercayaan; hasil birth chart tidak dinyatakan sebagai fakta ilmiah.

## 5. Konten ensiklopedia

Konten yang dibuat untuk aplikasi (karakter weton, zodiak, shio, artikel) adalah **ringkasan editorial** dari tradisi yang sumbernya tercantum di atas atau ditandai `needs-review`. Aplikasi tidak menyalin artikel berhak cipta penuh tanpa lisensi.

Aturan validasi:
- Klaim sejarah/angka harus memiliki minimal dua sumber sebelum status `verified`.
- Interpretasi antar aliran primbon disimpan terpisah.
- Jika konflik, status `conflict` dan kedua versi ditampilkan.
- Tanggal pembaruan selalu dicatat.

## 6. Data Research & Import Engine

Aplikasi tidak mengklaim “mengambil seluruh internet”. Engine menyediakan:
- Source registry (nama, URL, jenis, bahasa, kredibilitas, lisensi, status, catatan verifikasi).
- Import CSV/JSON/Markdown/manual/bulk.
- Normalisasi bahasa Indonesia, deduplikasi, pengelompokan topik, metadata.
- Deteksi konflik & pemeriksaan kelengkapan.
- Log error, riwayat impor, sinkronisasi manual.

Pada browser, pengambilan lintas-origin tunduk pada CORS; robots.txt dan ketentuan situs tetap harus dipatuhi. Untuk produksi, gunakan backend/ETL terpisah dengan izonya sendiri; aplikasi tetap menerima hasilnya lewat import.

## 7. Sumber yang belum terverifikasi

Daftar berikut sengaja dibiarkan kosong agar tidak mengarang referensi. Admin dapat menambahkan via menu **Admin → Sources** setelah memverifikasi:

- Naskah primbon fisik tertentu yang belum memiliki transkrip online.
- Tanggal Imlek sebelum rentang dukungan library.
- Interpretasi shio dari aliran tertentu yang belum dibandingkan dua sumber.

## 8. Status verifikasi implementasi

- `src/tests/wetonMatrix.test.ts` dan `src/tests/javanese.test.ts` mengunci epoch, kongruensi, tabel kurup, batas 2052, serta jangkar siklus 5/6/8/9/10 hari.
- `src/tests/chinese.test.ts` memakai `lunar-javascript` untuk Imlek dan BaZi; tidak ada hardcode tanggal Imlek.
- `src/tests/birthChart.test.ts` membandingkan ASC/MC/cusp 2 dengan chart kontrol dan rumus Placidus independen; toleransi 0,05°.
- `src/tests/dataIntegrity.test.ts` memastikan 35 weton, 12 zodiak, 12 shio, 5 elemen, dan semua `sourceIds` memiliki entitas di registry.
- `npm run test:e2e` menjalankan build produksi + preview dan menguji 15 rute utama, pencarian, kalender, kuis, profil, admin, AI fallback, tema, navigasi mobile/IFP, serta reload offline.

Keterbatasan tetap: tidak ada akuisisi otomatis "seluruh internet"; import tunduk pada CORS, robots.txt, ToS, lisensi, atribusi, dan rate limit sumber. Semua interpretasi tetap budaya/kepercayaan/hiburan, bukan fakta ilmiah.
