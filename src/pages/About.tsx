import { Link } from 'react-router-dom';
import {
  AlertTriangle, ArrowRight, BookOpen, CalendarDays, Check, ExternalLink,
  FileText, Info, Layers, ShieldCheck, Sparkles, UsersRound, WifiOff,
} from 'lucide-react';
import { Badge, Card, CardHeader, Disclaimer, PageHeader } from '@/components/ui/primitives';
import { CULTURAL_DISCLAIMER } from '@/lib/compatibility/engine';
import { sourceRegistry } from '@/lib/data/sources';

const APP_VERSION = '1.0.0';

const VERIFIABLE = [
  'Konversi kalender Jawa memakai epoch 8 Juli 1633 dan tabel kurup yang dapat diaudit; tanggal setelah 25 Agustus 2052 ditandai spekulatif.',
  'Penanggalan Imlek, gan-zhi, dan shio dihitung dari kalender lunar, bukan dari tahun Gregorian saja.',
  'Posisi ekliptika Matahari dan planet dihitung dengan astronomy-engine; zona waktu memakai data IANA bawaan browser.',
  'Siklus 7 hari × 5 pasaran (35 weton), 12 tanda zodiak, 12 shio, dan 30 wuku adalah struktur kalender yang dapat dihitung ulang.',
];

const BELIEFS = [
  'Makna neptu, sifat weton, dan bacaan primbon adalah tafsir tradisi yang berbeda-beda antaraliran.',
  'Karakter zodiak Barat, relasi shio (san-he, liu-he, clash, harm), dan horoskop adalah warisan kepercayaan astrologi.',
  'Skor kecocokan hanyalah indeks kualitatif dari kategori tiap metode, bukan pengukuran ilmiah hubungan.',
  'Jawaban Astra AI merangkum data lokal dan tetap tunduk pada batas kepercayaan yang sama.',
];

const LIMITATIONS = [
  'Kalender Jawa setelah 25 Agustus 2052 tidak memiliki kurup resmi, sehingga hasilnya diberi label spekulatif.',
  'Tanggal sebelum Imlek masih memakai shio tahun lunar sebelumnya; aplikasi tidak menyamakan shio dengan tahun Masehi.',
  'Tanggal di sekitar pergantian zodiak Barat sebaiknya dilengkapi jam dan tempat lahir agar dapat memakai posisi Matahari astronomis.',
  'Birth chart dengan jam tidak diketahui memakai perkiraan 12:00 dan menandai ASC, Bulan, dan rumah sebagai tidak pasti.',
  'Data yang belum memenuhi syarat sumber ditandai needs-review atau unverified; aplikasi tidak mengarang referensi.',
  'Pengambilan data otomatis dari situs pihak ketiga dibatasi CORS, robots.txt, dan lisensi; tersedia jalur impor manual.',
  'Aplikasi tidak memberikan nasihat medis, legal, finansial, atau jaminan atas keputusan hidup.',
];

const LICENSES = [
  { name: 'astronomy-engine, lunar-javascript, React, dan pustaka UI', license: 'MIT' },
  { name: 'Port algoritma weton Beauducel', license: 'BSD-3-Clause' },
  { name: 'Karjanto & Beauducel (2020), An Ethnoarithmetic Excursion into the Javanese Calendar', license: 'CC BY-SA 4.0' },
  { name: 'Ringkasan artikel dan interpretasi lokal', license: 'Tulisan editorial dengan atribusi sumber; cek lisensi tiap sumber sebelum menggunakan ulang' },
];

export default function About() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tentang aplikasi"
        title="Tentang ASTRA NUSANTARA"
        description="Ensiklopedia digital Weton Jawa, Zodiak Barat, dan Shio Tiongkok yang berjalan lokal, dapat dipasang, dan dibuat untuk pembelajaran budaya."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="gold">Versi {APP_VERSION}</Badge>
            <Badge tone="good">Offline-first</Badge>
          </div>
        }
      />

      <Card className="border-gold/25 bg-gradient-to-r from-navy-800/80 to-navy-900/70">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-gold/25 bg-gold/10 text-gold-300"><BookOpen className="h-6 w-6" /></span>
          <div>
            <h2 className="font-display text-2xl text-gold-200">Misi kami</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
              Menyediakan ruang belajar yang jujur tentang tiga sistem pengetahuan budaya: weton dari Jawa, zodiak dari tradisi Barat,
              dan shio dari kalender Tiongkok. Kami menghitung bagian yang memang dapat diverifikasi, menyimpan interpretasi sebagai
              tradisi, dan membuat semuanya tetap dapat diakses tanpa jaringan.
            </p>
            <p className="mt-3 text-xs uppercase tracking-[0.24em] text-gold-400">Dibuat untuk pembelajaran budaya</p>
          </div>
        </div>
      </Card>

      <section aria-labelledby="verifikasi-heading" className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Yang dapat diverifikasi"
            subtitle="Perhitungan kalender dan astronomi; dapat dicek ulang dengan sumber publik."
            icon={<CalendarDays className="h-5 w-5" />}
          />
          <ul className="space-y-2.5">
            {VERIFIABLE.map((item) => (
              <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /> {item}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2"><Badge tone="good">Algoritma publik</Badge><Badge tone="good">Dapat diaudit</Badge></div>
        </Card>

        <Card>
          <CardHeader
            title="Yang merupakan kepercayaan"
            subtitle="Tafsir, simbol, dan hiburan; tidak dinyatakan sebagai fakta ilmiah."
            icon={<Sparkles className="h-5 w-5" />}
          />
          <ul className="space-y-2.5">
            {BELIEFS.map((item) => (
              <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /> {item}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2"><Badge tone="caution">Tradisi</Badge><Badge tone="caution">Kepercayaan</Badge><Badge tone="caution">Hiburan</Badge></div>
        </Card>
      </section>

      <Card>
        <CardHeader
          title="Registri sumber dan dokumentasi data"
          subtitle="Metadata sumber menyimpan nama, URL, lisensi, kredibilitas, dan catatan verifikasi."
          icon={<Layers className="h-5 w-5" />}
        />
        <div className="mb-5 flex flex-wrap gap-2">
          <Link to="/admin" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-gold/35 px-4 py-2 text-sm font-semibold text-gold-200 transition hover:bg-gold/10">
            Kelola registri di Admin <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="/DATA_SOURCES.md"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-200 transition hover:border-gold/30 hover:text-gold-200"
          >
            <FileText className="h-4 w-4" /> Dokumen data (DATA_SOURCES.md) <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
        <p className="mb-4 text-xs leading-relaxed text-slate-500">
          Berkas dokumentasi disertakan bersama kode sumber proyek. Daftar di bawah adalah registry metadata, bukan bukti bahwa konten
          dapat diambil otomatis; pengambilan lintas-origin tetap tunduk pada CORS, robots.txt, dan lisensi.
        </p>
        <ul className="grid gap-2 md:grid-cols-2">
          {sourceRegistry.map((source) => (
            <li key={source.id} className="rounded-xl border border-white/10 bg-navy-950/40 p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-300 hover:text-gold-200">
                  {source.name} <ExternalLink className="h-3 w-3" />
                </a>
                <Badge tone={source.credibility === 'high' ? 'good' : source.credibility === 'medium' ? 'neutral' : 'caution'}>
                  {source.credibility}
                </Badge>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{source.verificationNote}</p>
              <p className="mt-2 text-[11px] text-slate-500">Lisensi: {source.license} · status: {source.status}</p>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Provider dan perilaku offline"
            subtitle="Fitur inti tidak memerlukan jaringan; provider AI bersifat opsional."
            icon={<WifiOff className="h-5 w-5" />}
          />
          <ul className="space-y-2.5 text-sm leading-relaxed text-slate-300">
            <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /> Data inti dibundle sebagai seed dan disimpan di IndexedDB, sehingga kalkulator, ensiklopedia, dan pencarian bekerja offline.</li>
            <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /> Manifest, ikon, dan service worker memungkinkan aplikasi dipasang ke layar utama (PWA) dan memuat shell saat tanpa jaringan.</li>
            <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /> Astra AI mendukung <span className="text-gold-200">Gemini</span>, <span className="text-gold-200">OpenAI-compatible</span>, <span className="text-gold-200">Ollama</span>, atau <span className="text-gold-200">none</span>.</li>
            <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /> Kunci API dienkripsi lokal dengan AES-GCM; jika provider tidak aktif atau gagal, jawaban jatuh ke pencarian lokal.</li>
            <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /> Profil, riwayat, dan favorit disimpan di localStorage perangkat; tidak ada telemetri bawaan.</li>
          </ul>
          <Link to="/ai" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200">
            Lihat pengaturan AI <ArrowRight className="h-4 w-4" />
          </Link>
        </Card>

        <Card>
          <CardHeader
            title="Batasan yang perlu diketahui"
            subtitle="Kami memilih tidak mengklaim lebih dari yang dapat dihitung dan diverifikasi."
            icon={<AlertTriangle className="h-5 w-5" />}
          />
          <ul className="space-y-2.5 text-sm leading-relaxed text-slate-300">
            {LIMITATIONS.map((item) => (
              <li key={item} className="flex gap-2.5"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" /> {item}</li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Peran dan keterbatasan admin"
          subtitle="Kontrol pengelolaan data bersifat lokal, bukan sistem autentikasi."
          icon={<UsersRound className="h-5 w-5" />}
        />
        <div className="flex flex-wrap gap-2">
          <Badge tone="gold">Super Admin</Badge>
          <Badge tone="neutral">Editor</Badge>
          <Badge tone="neutral">Researcher</Badge>
          <Badge tone="neutral">User</Badge>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          Peran di atas mengatur tampilan dan izin UI di dalam browser (misalnya mengelola artikel, interpretasi, sumber, atau cadangan).
          Tidak ada login server, tidak ada pembuktian identitas jaringan, dan siapa pun yang memiliki akses ke browser/perangkat dapat
          mengubah peran. Jangan menjadikan fitur ini sebagai pembatas akses keamanan atau perlindungan data sensitif.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          Setiap perubahan admin dicatat dalam audit log lokal; pencadangan sengaja tidak menyertakan kunci enkripsi.
        </p>
      </Card>

      <Card>
        <CardHeader
          title="Lisensi dan atribusi"
          subtitle="Kami menghormati lisensi sumber dan tidak menyalin artikel berhak cipta penuh."
          icon={<ShieldCheck className="h-5 w-5" />}
        />
        <ul className="grid gap-2 md:grid-cols-2">
          {LICENSES.map((item) => (
            <li key={item.name} className="rounded-xl border border-white/10 bg-navy-950/40 p-3.5">
              <p className="text-sm font-medium text-slate-200">{item.name}</p>
              <p className="mt-1 text-xs text-gold-300">{item.license}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Sejarah dan angka kalender dinukil dengan atribusi; interpretasi tradisional ditulis ulang sebagai ringkasan editorial untuk
          pembelajaran. Bila Anda menggunakan ulang konten atau kode, periksa ketentuan tiap sumber terlebih dahulu.
        </p>
      </Card>

      <Disclaimer className="border-amber-400/40 bg-amber-400/10 p-5 text-sm" />
      <p className="px-1 text-sm leading-relaxed text-slate-400">{CULTURAL_DISCLAIMER}</p>

      <footer className="flex flex-col gap-2 border-t border-white/10 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>ASTRA NUSANTARA · Versi {APP_VERSION} · 27 November 2026</p>
        <p>Dibuat untuk pembelajaran budaya · Data lokal · Tanpa telemetri</p>
      </footer>
    </div>
  );
}
