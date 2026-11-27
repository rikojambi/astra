# DATABASE SCHEMA — ASTRA NUSANTARA

Database: IndexedDB (`astra-nusantara`, version 1) melalui Dexie.

## 1. Tabel / collection

| Collection | Primary key | Index | Tujuan |
|---|---|---|---|
| `users` | `id` | `email`, `role`, `createdAt` | Akun lokal (role: Super Admin/Editor/Researcher/User) |
| `user_profiles` | `id` | `userId`, `birthDate`, `updatedAt` | Profil pribadi & preferensi privasi |
| `weton_days` | `id` (0..6) | `name`, `neptu` | Neptu saptawara |
| `weton_pasaran` | `id` (0..4) | `name`, `neptu` | Neptu pancawara |
| `weton_profiles` | `id` (`day-pasaran`) | `day`, `pasaran`, `totalNeptu` | 35 kombinasi weton |
| `weton_interpretations` | `id` | `wetonId`, `school`, `domain`, `verification` | Variasi interpretasi per aliran |
| `javanese_calendar` | `id` (YYYY-MM-DD) | `date`, `ajYear`, `wuku`, `pasaran` | Cache konversi tanggal |
| `wuku` | `id` (1..30) | `name` | 30 wuku + informasi pawukon |
| `zodiac_signs` | `id` (`aries`...) | `name`, `element`, `modality` | 12 zodiak Barat |
| `zodiac_profiles` | `id` | `signId`, `locale` | Konten detail zodiak |
| `zodiac_interpretations` | `id` | `signId`, `domain`, `sourceIds` | Interpretasi per domain |
| `chinese_zodiac` | `id` (`rat`...) | `name`, `order` | 12 shio |
| `chinese_zodiac_years` | `id` | `ganZhi`, `animalId`, `elementId`, `startDate`, `endDate` | Tahun shio berbasis Imlek |
| `chinese_elements` | `id` | `name`, `pinyin` | Wu Xing |
| `compatibility_rules` | `id` | `system`, `method`, `verification` | Aturan kecocokan + dokumen sumber |
| `compatibility_results` | `id` | `system`, `profileA`, `profileB`, `createdAt` | Riwayat hasil kecocokan |
| `birth_charts` | `id` | `profileId`, `createdAt` | Hasil birth chart |
| `horoscope_content` | `id` | `date`, `period`, `signSystem`, `signId`, `category` | Ramalan harian/mingguan/bulanan/tahunan |
| `knowledge_articles` | `id` | `categoryId`, `slug`, `updatedAt`, `verification` | Artikel ensiklopedia |
| `knowledge_categories` | `id` | `slug` | Kategori artikel |
| `sources` | `id` | `url`, `type`, `status`, `license` | Source registry |
| `source_citations` | `id` | `sourceId`, `entityType`, `entityId` | Relasi klaim ↔ sumber |
| `data_imports` | `id` | `format`, `status`, `createdAt` | Riwayat impor |
| `data_validation_logs` | `id` | `entityType`, `entityId`, `severity`, `createdAt` | Log validasi & konflik |
| `ai_settings` | `id` (`default`) | `provider` | Konfigurasi AI (API key terenkripsi) |
| `app_settings` | `id` (`default`) | — | Tema, bahasa, opsi privasi |
| `audit_logs` | `id` | `actorId`, `action`, `entityType`, `createdAt` | Jejak perubahan |
| `illustrations` | `id` | `slug`, `category`, `updatedAt` | Aset ilustrasi lokal + metadata |
| `crypto_keys` | `id` | `createdAt` | `CryptoKey` non-extractable untuk enkripsi API key |

Total 29 collection pada Dexie versi 1. `crypto_keys` sengaja dikecualikan dari backup/restore.

## 2. Contoh tipe utama (TypeScript)

```ts
interface EntityBase {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  verification?: 'verified' | 'needs-review' | 'unverified' | 'conflict';
  sourceIds?: string[];
}

interface WetonProfile extends EntityBase {
  id: string;          // "selasa-kliwon"
  dayId: number;       // 0 = Minggu ... 6 = Sabtu
  pasaranId: number;   // 0 = Legi ... 4 = Kliwon
  totalNeptu: number;
  summary: string;
  positiveTraits: string[];
  developmentTraits: string[];
  lifePotentials: string[];
  socialRelations: string[];
  career: string[];
  fortune: string[];
  partner: string[];
  challenges: string[];
}

interface CompatibilityRule extends EntityBase {
  id: string;
  system: 'weton' | 'western' | 'chinese';
  method: string;
  formula: string;
  sourceIds: string[];
  outcomes: Record<string, { label: string; meaning: string }>;
  notes: string;
}

interface HoroscopeContent extends EntityBase {
  id: string;
  date: string;         // YYYY-MM-DD
  period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  signSystem: 'western' | 'chinese';
  signId: string;
  category: 'general' | 'career' | 'finance' | 'social' | 'love' | 'growth';
  text: string;
  sourceStatus: 'editorial-local' | 'imported' | 'needs-review';
}
```

## 3. Relasi logis

```text
users 1──* user_profiles
user_profiles 1──* birth_charts / compatibility_results
weton_profiles 1──* weton_interpretations
zodiac_signs 1──1 zodiac_profiles
zodiac_signs 1──* zodiac_interpretations
chinese_zodiac 1──* chinese_zodiac_years
knowledge_categories 1──* knowledge_articles
sources 1──* source_citations
```

IndexedDB tidak mendukung foreign key; relasi dijaga oleh repository layer dan divalidasi saat import.

## 4. Indeks & query penting

- `javanese_calendar.date` untuk lookup kalender cepat.
- `horoscope_content.[date+period+signId]` untuk ramalan harian.
- `knowledge_articles.[categoryId+updatedAt]` untuk artikel terbaru.
- `source_citations.[sourceId+entityType+entityId]` untuk referensi cepat.
- `audit_logs.[createdAt]` untuk riwayat.

## 5. Backup & restore

`backup.ts` mengekspor semua collection ke JSON versi skema, termasuk metadata `schemaVersion`, `exportedAt`, dan `checksum` sederhana. Restore melakukan validasi versi, konfirmasi overwrite, dan mencatat audit log.

## 6. Seed data

Seed data hanya berisi konten yang dapat dijelaskan sumbernya atau diberi status `needs-review`. Tidak ada referensi palsu. Lihat `DATA_SOURCES.md`.

## 7. Status verifikasi & batasan

- Schema dan seed pipeline diuji oleh `src/tests/database.test.ts` dengan `fake-indexeddb`.
- Rolle `Super Admin/Editor/Researcher/User` hanya kontrol UI lokal, bukan autentikasi jaringan.
- Backup JSON mencakup 28 collection; `crypto_keys` tidak diekspor karena bersifat rahasia per perangkat.
- Semua relasi bersifat logis dan divalidasi repository/import; IndexedDB tidak menyediakan foreign key.
