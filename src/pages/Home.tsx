import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BookOpen, CalendarDays, ChartNoAxesCombined, CircleDot, Compass,
  Download, Home as HomeIcon, Moon, RefreshCw, ShieldCheck, Sparkles, Sun,
  UserRound, UsersRound,
} from 'lucide-react';
import { Wheel } from '@/components/charts/Wheel';
import type { WheelSegment } from '@/components/charts/Wheel';
import { Badge, Button, Card, CardHeader, Disclaimer } from '@/components/ui/primitives';
import { getCosmicDay } from '@/lib/calendar/daily';
import { CULTURAL_DISCLAIMER } from '@/lib/compatibility/engine';
import { chineseZodiac } from '@/lib/data/chineseZodiac';
import { wukuList } from '@/lib/data/elements';
import { wetonProfiles } from '@/lib/data/weton';
import { zodiacSigns } from '@/lib/data/zodiac';
import { formatDateId, todayISO } from '@/lib/utils/date';
import { randomKnowledge } from '@/lib/utils/search';
import type { Element, Modality } from '@/types';

const QUICK_LINKS = [
  { to: '/', label: 'Beranda', description: 'Ringkasan tiga sistem dan akses cepat.', icon: HomeIcon },
  { to: '/weton', label: 'Kalkulator Weton', description: 'Konversi tanggal lahir ke hari dan pasaran.', icon: CircleDot },
  { to: '/weton/encyclopedia', label: 'Ensiklopedia Weton', description: 'Telaah 35 kombinasi weton beserta catatannya.', icon: BookOpen },
  { to: '/compatibility', label: 'Kecocokan', description: 'Bandingkan pembacaan weton, zodiak, dan shio.', icon: UsersRound },
  { to: '/zodiac', label: 'Zodiak Barat', description: 'Dua belas tanda dalam tradisi astrologi Barat.', icon: Sparkles },
  { to: '/shio', label: 'Shio & Wu Xing', description: 'Siklus Imlek, gan-zhi, dan lima unsur.', icon: Compass },
  { to: '/birth-chart', label: 'Birth Chart', description: 'Posisi planet astronomis berdasarkan waktu lahir.', icon: ChartNoAxesCombined },
  { to: '/calendar', label: 'Kalender Kosmik', description: 'Lihat posisi kalender Jawa, Imlek, dan Matahari.', icon: CalendarDays },
  { to: '/knowledge', label: 'Pengetahuan', description: 'Artikel ringkas sejarah dan makna tradisi.', icon: BookOpen },
  { to: '/profile', label: 'Profil Saya', description: 'Ruang pribadi lokal untuk profil dan favorit.', icon: UserRound },
  { to: '/ai', label: 'Astra AI', description: 'Tanya jawab dengan konteks data lokal.', icon: Sparkles },
  { to: '/admin', label: 'Admin', description: 'Kelola data, sumber, dan cadangan lokal.', icon: ShieldCheck },
  { to: '/about', label: 'Tentang', description: 'Metode, batasan, dan kredit aplikasi.', icon: Moon },
] as const;

const ELEMENT_LABEL: Record<Element, string> = { Fire: 'Api', Earth: 'Tanah', Air: 'Angin', Water: 'Air' };
const MODALITY_LABEL: Record<Modality, string> = { Cardinal: 'Kardinal', Fixed: 'Tetap', Mutable: 'Berubah' };

export default function Home() {
  const navigate = useNavigate();
  const cosmic = useMemo(() => getCosmicDay(todayISO()), []);
  const [knowledge, setKnowledge] = useState(randomKnowledge);

  const segments: WheelSegment[] = useMemo(
    () => zodiacSigns.map((sign) => ({
      id: sign.id,
      label: sign.nameId.split(' ')[0],
      symbol: sign.symbol,
      color: sign.color,
    })),
    [],
  );

  const features = useMemo(() => [
    { label: 'Weton Jawa', count: wetonProfiles.length, caption: 'kombinasi 7 hari dan 5 pasaran', to: '/weton/encyclopedia', icon: CircleDot },
    { label: 'Zodiak Barat', count: zodiacSigns.length, caption: 'tanda tropikal dalam tradisi Barat', to: '/zodiac', icon: Sparkles },
    { label: 'Shio Tiongkok', count: chineseZodiac.length, caption: 'hewan dalam siklus cabang', to: '/shio', icon: Compass },
    { label: 'Wuku', count: wukuList.length, caption: 'pembagian siklus pawukon', to: '/calendar', icon: CalendarDays },
  ], []);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-gold/20 bg-gradient-to-br from-navy-800/80 via-navy-900/85 to-navy-950/90 p-6 shadow-glow sm:p-10 lg:p-14">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-cosmic-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="animate-fade-up">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <Badge tone="gold">Ensiklopedia budaya</Badge>
              <Badge tone="neutral">Offline-first</Badge>
              <Badge tone="caution">Tradisi, bukan ramalan ilmiah</Badge>
            </div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.35em] text-gold-400">Tiga sistem · satu ruang belajar</p>
            <h1 className="font-display text-5xl leading-[1.05] tracking-tight text-gold-100 sm:text-6xl lg:text-7xl">
              ASTRA NUSANTARA
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Weton Jawa, Zodiak Barat, dan Shio Tiongkok hadir dalam satu ensiklopedia digital.
              Kami mempelajari ketiganya sebagai <span className="text-gold-200">tradisi, kepercayaan, dan warisan budaya</span> —
              bukan sebagai fakta ilmiah atau penentu nasib.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/weton" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-600 px-5 py-2.5 text-sm font-semibold text-navy-950 transition hover:brightness-110">
                Mulai dari weton <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/knowledge" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-gold/35 px-5 py-2.5 text-sm font-semibold text-gold-200 transition hover:bg-gold/10">
                <BookOpen className="h-4 w-4" /> Jelajahi pengetahuan
              </Link>
              <Link to="/about" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300 transition hover:border-gold/30 hover:text-gold-200">
                Metode & batasan
              </Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-gold/20" aria-hidden="true" />
            <div className="relative grid place-items-center py-4">
              <img
                src="/icons/astra-mark.svg"
                alt="Tanda ASTRA NUSANTARA"
                className="h-44 w-44 rounded-3xl border border-gold/30 bg-navy-950/70 object-contain p-5 shadow-glow animate-float sm:h-56 sm:w-56"
              />
            </div>
            <p className="text-center text-xs leading-relaxed text-slate-500">
              Simbol ini menaungi tiga sistem yang berdiri sendiri, bukan satu ramalan tunggal.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="fitur-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-400">Jelajahi koleksi</p>
            <h2 id="fitur-heading" className="mt-1 font-display text-2xl text-gold-100 sm:text-3xl">Empat pintu masuk pengetahuan</h2>
          </div>
          <p className="text-xs text-slate-500">Jumlah mengikuti data yang tersedia di perangkat.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => (
            <Link key={feature.label} to={feature.to} className="group rounded-2xl border border-gold/15 bg-navy-900/70 p-5 shadow-panel backdrop-blur-sm transition hover:-translate-y-1 hover:border-gold/40">
              <div className="flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-gold/25 bg-gold/10 text-gold-300"><feature.icon className="h-5 w-5" /></span>
                <ArrowRight className="h-4 w-4 text-slate-600 transition group-hover:text-gold-300" />
              </div>
              <p className="mt-5 font-display text-4xl text-gold-200">{feature.count}</p>
              <p className="mt-1 text-sm font-semibold text-slate-200">{feature.label}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{feature.caption}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader
            title="Kosmos hari ini"
            subtitle={`${formatDateId(cosmic.iso)} · ${cosmic.gregorianWeekday}`}
            icon={<CalendarDays className="h-5 w-5" />}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="gold">Weton {cosmic.javanese.weton}</Badge>
            <Badge tone="neutral">Neptu {cosmic.javanese.totalNeptu}</Badge>
            <Badge tone="neutral">Wuku {cosmic.javanese.wuku}</Badge>
            {cosmic.nobleDay && <Badge tone="good">Dina mulya: {cosmic.nobleDay}</Badge>}
          </div>
          <dl className="mt-5 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-navy-950/40 p-3.5">
              <dt className="text-[11px] uppercase tracking-wider text-slate-500">Kalender Jawa</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-200">
                {cosmic.javanese.dina} {cosmic.javanese.wulan} · tahun AJ {cosmic.javanese.ajYear} · {cosmic.javanese.taun} {cosmic.javanese.windu}
              </dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-navy-950/40 p-3.5">
              <dt className="text-[11px] uppercase tracking-wider text-slate-500">Kalender Tiongkok</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-200">
                {cosmic.chinese.animalName} · {cosmic.chinese.ganZhiYear} · {cosmic.chinese.elementName}
              </dd>
              <dd className="mt-1 text-xs text-slate-500">Tanggal Imlek: {cosmic.chinese.lunarDate}</dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-navy-950/40 p-3.5">
              <dt className="text-[11px] uppercase tracking-wider text-slate-500">Matahari tropikal</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-200">
                {cosmic.western.name} · {ELEMENT_LABEL[cosmic.western.element]} / {MODALITY_LABEL[cosmic.western.modality]}
              </dd>
              <dd className="mt-1 text-xs text-slate-500">{cosmic.western.note}</dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-navy-950/40 p-3.5">
              <dt className="text-[11px] uppercase tracking-wider text-slate-500">Catatan kalender</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-200">
                {cosmic.festivals.length ? `Perayaan: ${cosmic.festivals.join(', ')}.` : 'Tidak ada perayaan yang tercatat untuk tanggal ini.'}
              </dd>
              <dd className="mt-1 text-xs text-slate-500">Kurup: {cosmic.javanese.kurup}</dd>
            </div>
          </dl>
          {cosmic.notes.length > 0 && (
            <ul className="mt-4 space-y-2 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3.5 text-xs leading-relaxed text-amber-100/85">
              {cosmic.notes.map((note) => <li key={note}>• {note}</li>)}
            </ul>
          )}
          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Ini adalah data kalender dan penamaan tradisi. Tidak ada ramalan harian yang dinyatakan sebagai kepastian.
          </p>
          <Link to="/calendar" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200">
            Buka kalender kosmik <ArrowRight className="h-4 w-4" />
          </Link>
        </Card>

        <Card>
          <CardHeader
            title="Roda dua belas tanda"
            subtitle="Bagian dari tradisi zodiak Barat; pilih segmen untuk membaca datanya."
            icon={<Sparkles className="h-5 w-5" />}
          />
          <Wheel
            segments={segments}
            activeId={cosmic.western.id}
            onSelect={(id) => navigate(`/zodiac/${id}`)}
            size={360}
          />
          <p className="mt-2 text-center text-xs leading-relaxed text-slate-500">
            Tanda yang disorot mengikuti konvensi tanggal tropikal untuk hari ini. Pembacaan karakter adalah tradisi astrologi.
          </p>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Pengetahuan acak"
          subtitle="Satu artikel ringkas dari koleksi lokal untuk menambah wawasan budaya."
          icon={<BookOpen className="h-5 w-5" />}
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-2">
            <Badge tone="gold">{knowledge.type}</Badge>
            <h3 className="font-display text-xl text-gold-200">{knowledge.title}</h3>
            <p className="text-sm leading-relaxed text-slate-400">{knowledge.snippet}</p>
            <Link to={knowledge.href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200">
              Baca artikel <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <Button variant="outline" onClick={() => setKnowledge(randomKnowledge())} className="shrink-0">
            <RefreshCw className="h-4 w-4" /> Artikel lain
          </Button>
        </div>
        <p className="mt-4 border-t border-white/10 pt-3 text-xs text-slate-500">
          Ringkasan editorial mengenai tradisi; bukan kesimpulan ilmiah.
        </p>
      </Card>

      <section aria-labelledby="akses-heading">
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-gold-400">Akses cepat</p>
          <h2 id="akses-heading" className="mt-1 font-display text-2xl text-gold-100 sm:text-3xl">Semua sudut ensiklopedia</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="group flex min-h-20 items-start gap-3 rounded-2xl border border-white/10 bg-navy-900/60 p-4 transition hover:border-gold/35 hover:bg-navy-900"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-gold/20 bg-gold/5 text-gold-300">
                <link.icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-200 group-hover:text-gold-200">
                  {link.label} <ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-slate-500">{link.description}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <Card className="border-gold/25 bg-gradient-to-r from-navy-800/80 to-navy-900/70">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-gold/25 bg-gold/10 text-gold-300"><Download className="h-5 w-5" /></span>
            <div>
              <h2 className="font-display text-xl text-gold-200">Pasang sebagai aplikasi (PWA)</h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-400">
                Buka menu browser Anda, pilih <span className="text-slate-200">Tambahkan ke layar utama</span> atau{' '}
                <span className="text-slate-200">Install aplikasi</span>. Manifest, ikon, dan service worker sudah disiapkan agar
                ensiklopedia tetap dapat dibuka tanpa jaringan setelah dimuat sekali.
              </p>
            </div>
          </div>
          <Link to="/about" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-gold/30 px-4 py-2 text-sm font-semibold text-gold-200 transition hover:bg-gold/10">
            Lihat detail offline <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Card>

      <Disclaimer />
      <p className="px-1 text-xs leading-relaxed text-slate-500">{CULTURAL_DISCLAIMER}</p>
    </div>
  );
}
