import { useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Briefcase,
  CalendarDays,
  Compass,
  Download,
  Heart,
  Orbit,
  Sparkles,
  Star,
  Telescope,
  Users,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, Disclaimer, Field, Input, PageHeader, Select } from '@/components/ui/primitives';
import { Wheel, type WheelSegment } from '@/components/charts/Wheel';
import { zodiacSigns } from '@/lib/data/zodiac';
import { computeWesternProfile, isZodiacBoundary } from '@/lib/astro/zodiac';
import { buildWesternMatrix, CULTURAL_DISCLAIMER } from '@/lib/compatibility/engine';
import { buildPdfReport, type ReportSection } from '@/lib/utils/pdf';
import { isValidISODate } from '@/lib/utils/date';
import type { ZodiacSign } from '@/types';

type Tone = 'good' | 'neutral' | 'caution' | 'gold';

const ISO_UTC_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

function toneForWesternLabel(label: string): Tone {
  if (label === 'Selaras') return 'good';
  if (label === 'Menantang') return 'caution';
  return 'neutral';
}

function namesFromIds(ids: string[]): string[] {
  return ids.map((id) => zodiacSigns.find((sign) => sign.id === id)?.name ?? id);
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-950/40 p-3">
      <p className="text-[11px] uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-slate-200">{value}</p>
    </div>
  );
}

function ListBlock({ title, items, icon }: { title: string; items: string[]; icon?: ReactNode }) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-gold-200">{icon}{title}</h3>
      <ul className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-slate-300">
        {items.map((item) => <li key={item} className="flex gap-2"><span className="text-gold-400">•</span><span>{item}</span></li>)}
      </ul>
    </div>
  );
}

function ProseBlock({ title, text, icon }: { title: string; text: string; icon?: ReactNode }) {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-gold-200">{icon}{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">{text}</p>
    </div>
  );
}

function buildSignSections(sign: ZodiacSign): ReportSection[] {
  return [
    {
      heading: 'Identitas tradisional',
      paragraphs: [
        `${sign.nameId} — ${sign.tagline}`,
        `Periode konvensional: ${sign.period}. Elemen: ${sign.element}. Modalitas: ${sign.modality}. Penguasa: ${sign.ruler}. Simbol: ${sign.symbol}.`,
        sign.description,
      ],
    },
    { heading: 'Sifat, kekuatan, dan tantangan', paragraphs: [], bullets: [
      ...sign.traits.map((item) => `Sifat: ${item}`),
      ...sign.strengths.map((item) => `Kekuatan: ${item}`),
      ...sign.weaknesses.map((item) => `Kelemahan: ${item}`),
    ] },
    { heading: 'Komunikasi, sosial, cinta, dan karier', paragraphs: [
      `Komunikasi: ${sign.communication}`,
      `Sosial: ${sign.social}`,
      `Cinta: ${sign.love}`,
      `Karier: ${sign.career}`,
      `Lingkungan kerja: ${sign.workEnvironment}`,
    ] },
    { heading: 'Relasi dan latar budaya', paragraphs: [
      `Tanda yang secara tradisional dianggap serasi: ${namesFromIds(sign.compatible).join(', ') || '-'}.`,
      `Tanda yang dianggap menantang: ${namesFromIds(sign.challenging).join(', ') || '-'}.`,
      `Mitologi: ${sign.mythology}`,
      `Sejarah: ${sign.history}`,
    ], bullets: sign.funFacts.map((fact) => `Fakta menarik: ${fact}`) },
    { heading: 'Sumber dan batasan', paragraphs: [
      `ID sumber: ${(sign.sourceIds ?? sign.sources ?? []).join(', ') || 'tidak tercantum'}.`,
      'Astronomi menghitung posisi langit secara terukur; astrologi menafsirkannya secara simbolik. Astrologi bukan sains prediktif.',
      CULTURAL_DISCLAIMER,
    ] },
  ];
}

export default function Zodiac() {
  const [searchParams] = useSearchParams();
  const requestedSign = searchParams.get('sign');
  const [selectedId, setSelectedId] = useState(() =>
    zodiacSigns.some((sign) => sign.id === requestedSign) ? requestedSign! : 'aries',
  );
  const [partnerId, setPartnerId] = useState('taurus');
  const [date, setDate] = useState('');
  const [utcText, setUtcText] = useState('');

  const selected = zodiacSigns.find((sign) => sign.id === selectedId) ?? zodiacSigns[0];
  const partner = zodiacSigns.find((sign) => sign.id === partnerId) ?? zodiacSigns[1];
  const segments: WheelSegment[] = zodiacSigns.map((sign) => ({
    id: sign.id,
    label: sign.nameId,
    symbol: sign.symbol,
    color: sign.color,
  }));
  const matrix = useMemo(() => buildWesternMatrix(), []);
  const rowIndex = Math.max(0, zodiacSigns.findIndex((sign) => sign.id === selected.id));
  const colIndex = Math.max(0, zodiacSigns.findIndex((sign) => sign.id === partner.id));

  const trimmedUtc = utcText.trim();
  const utcDate = useMemo(() => {
    if (!ISO_UTC_PATTERN.test(trimmedUtc)) return undefined;
    const parsed = new Date(trimmedUtc);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  }, [trimmedUtc]);
  const utcInvalid = trimmedUtc.length > 0 && !utcDate;
  const dateValid = isValidISODate(date);
  const conventional = dateValid ? computeWesternProfile(date) : undefined;
  const solar = dateValid ? computeWesternProfile(date, utcDate) : undefined;
  const boundary = dateValid && isZodiacBoundary(date);
  const pairLabel = matrix[rowIndex]?.[colIndex] ?? '—';

  return (
    <>
      <PageHeader
        eyebrow="Astrologi Barat"
        title="Zodiak: roda dua belas tanda"
        description="Jelajahi dua belas tanda zodiak tropis, hitung tanda dari tanggal lahir, dan lihat matriks kecocokan tradisional. Semua tafsir dibaca sebagai warisan budaya, bukan ramalan ilmiah."
        action={
          <Button variant="outline" onClick={() => buildPdfReport(`zodiac-${selected.id}.pdf`, `Profil Zodiak ${selected.name}`, buildSignSections(selected))}>
            <Download className="h-4 w-4" /> Ekspor PDF
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card>
          <CardHeader title="Roda zodiak interaktif" subtitle="Pilih salah satu tanda untuk membuka profil lengkapnya." icon={<Orbit className="h-5 w-5" />} />
          <Wheel segments={segments} activeId={selected.id} onSelect={setSelectedId} size={440} />
          <p className="mt-3 text-center text-xs text-slate-500">Klik segmen atau gunakan tombol Enter/Spasi saat segmen difokuskan.</p>
        </Card>

        <Card>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <CardHeader title={`${selected.nameId}`} subtitle={selected.tagline} icon={<Compass className="h-5 w-5" />} />
            <Button variant="ghost" onClick={() => buildPdfReport(`zodiac-${selected.id}.pdf`, `Profil Zodiak ${selected.name}`, buildSignSections(selected))}>
              <Download className="h-4 w-4" /> PDF profil
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <Fact label="Simbol" value={selected.symbol} />
            <Fact label="Periode" value={selected.period} />
            <Fact label="Elemen" value={selected.element} />
            <Fact label="Modalitas" value={selected.modality} />
            <Fact label="Penguasa" value={selected.ruler} />
            <Fact label="Nama" value={selected.name} />
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <ProseBlock title="Deskripsi tradisional" text={selected.description} icon={<BookOpen className="h-4 w-4" />} />
            <ProseBlock title="Komunikasi" text={selected.communication} icon={<Sparkles className="h-4 w-4" />} />
            <ListBlock title="Sifat" items={selected.traits} icon={<Star className="h-4 w-4" />} />
            <ListBlock title="Kekuatan" items={selected.strengths} icon={<Sparkles className="h-4 w-4" />} />
            <ListBlock title="Kelemahan" items={selected.weaknesses} icon={<AlertTriangle className="h-4 w-4" />} />
            <ProseBlock title="Kehidupan sosial" text={selected.social} icon={<Users className="h-4 w-4" />} />
            <ProseBlock title="Cinta" text={selected.love} icon={<Heart className="h-4 w-4" />} />
            <ProseBlock title="Karier" text={selected.career} icon={<Briefcase className="h-4 w-4" />} />
            <ProseBlock title="Lingkungan kerja" text={selected.workEnvironment} icon={<Briefcase className="h-4 w-4" />} />
            <ListBlock title="Cenderung serasi" items={namesFromIds(selected.compatible)} icon={<Users className="h-4 w-4" />} />
            <ListBlock title="Cenderung menantang" items={namesFromIds(selected.challenging)} icon={<AlertTriangle className="h-4 w-4" />} />
            <ProseBlock title="Mitologi" text={selected.mythology} icon={<BookOpen className="h-4 w-4" />} />
            <ProseBlock title="Sejarah" text={selected.history} icon={<BookOpen className="h-4 w-4" />} />
            <ListBlock title="Fakta menarik" items={selected.funFacts} icon={<Star className="h-4 w-4" />} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-slate-500">ID sumber:</span>
            {(selected.sourceIds ?? []).map((sourceId) => <Badge key={sourceId} tone="neutral">{sourceId}</Badge>)}
          </div>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader title="Kalkulator tanda dari tanggal lahir" subtitle="Bandingkan konvensi tanggal dengan posisi Matahari sebenarnya." icon={<CalendarDays className="h-5 w-5" />} />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Tanggal lahir" hint="Format YYYY-MM-DD. Contoh: 1995-03-21">
            <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>
          <Field label="Waktu UTC (opsional)" hint="ISO 8601 dengan Z/offset, misal 1995-03-21T08:30:00Z">
            <Input type="text" value={utcText} onChange={(event) => setUtcText(event.target.value)} placeholder="1995-03-21T08:30:00Z" />
          </Field>
        </div>
        {(utcInvalid || (date.length > 0 && !dateValid)) && (
          <p className="mt-3 flex items-center gap-2 text-xs text-amber-300">
            <AlertTriangle className="h-4 w-4" />
            {utcInvalid ? 'Format waktu UTC tidak dikenali. Gunakan ISO 8601 seperti 1995-03-21T08:30:00Z.' : 'Tanggal lahir tidak valid.'}
          </p>
        )}
        {conventional && solar && (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-gold-200">Metode konvensional</h3>
                <Badge tone="neutral">{conventional.method}</Badge>
              </div>
              <p className="mt-2 font-display text-2xl text-gold-100">{conventional.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{conventional.note}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-gold-200">Longitude Matahari</h3>
                <Badge tone={utcDate ? 'gold' : 'neutral'}>{solar.method}</Badge>
              </div>
              <p className="mt-2 font-display text-2xl text-gold-100">{solar.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {utcDate
                  ? `Longitude ekliptika: ${solar.sunLongitude?.toFixed(2) ?? '-'}°. ${solar.note}`
                  : 'Isi waktu UTC untuk menghitung posisi Matahari. Tanpa waktu, aplikasi hanya memakai rentang tanggal konvensional.'}
              </p>
            </div>
          </div>
        )}
        {boundary && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-400/5 p-3.5 text-xs leading-relaxed text-amber-100/85">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <p>Tanggal ini berada dekat batas pergantian tanda. Konvensi tanggal dan posisi Matahari dapat menghasilkan tanda berbeda; sertakan jam dan tempat lahir bila ingin membandingkan.</p>
          </div>
        )}
        {solar && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button onClick={() => setSelectedId(solar.id)}>Lihat profil {solar.name}</Button>
            <span className="text-xs text-slate-500">Profil yang ditampilkan memakai metode {solar.method}.</span>
          </div>
        )}
        <div className="mt-4 grid gap-3 text-xs leading-relaxed text-slate-400 md:grid-cols-2">
          <p><strong className="text-slate-300">Konvensi tanggal:</strong> rentang tanggal tropis yang tetap digunakan sebagai kebiasaan editorial. Tidak memperhitungkan tahun, jam, atau lokasi pengamat.</p>
          <p><strong className="text-slate-300">Longitude ekliptika:</strong> posisi Matahari yang dihitung astronom-engine pada saat yang diberikan, lalu dibagi menjadi dua belas sektor 30°. Ini perhitungan astronomi; makna zodiaknya tetap tafsir astrologi.</p>
        </div>
      </Card>

      <Card className="mt-5">
        <CardHeader
          title="Matriks kecocokan dua belas tanda"
          subtitle="Baris dan kolom memakai ID tanda. Nilai diambil dari buildWesternMatrix()."
          icon={<Users className="h-5 w-5" />
        }
        />
        <div className="mb-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Tanda pertama">
              <Select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
                {zodiacSigns.map((sign) => <option key={sign.id} value={sign.id}>{sign.id} — {sign.nameId}</option>)}
              </Select>
            </Field>
            <Field label="Tanda pasangan">
              <Select value={partnerId} onChange={(event) => setPartnerId(event.target.value)}>
                {zodiacSigns.map((sign) => <option key={sign.id} value={sign.id}>{sign.id} — {sign.nameId}</option>)}
              </Select>
            </Field>
          </div>
          <div className="rounded-xl border border-gold/25 bg-gold/5 px-4 py-3 text-sm">
            <span className="text-xs uppercase tracking-wider text-slate-500">Pasangan terpilih</span>
            <p className="mt-1 text-gold-200">{selected.id} × {partner.id}: <strong>{pairLabel}</strong></p>
          </div>
        </div>
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="min-w-[880px] w-full border-collapse text-center text-[11px]">
            <thead>
              <tr className="bg-navy-800/70 text-gold-300">
                <th scope="col" className="sticky left-0 z-10 border-b border-r border-white/10 bg-navy-800 px-2 py-2 text-left">Baris / Kolom</th>
                {zodiacSigns.map((sign) => (
                  <th scope="col" key={sign.id} className={`border-b border-white/10 px-1.5 py-2 font-medium ${sign.id === selected.id || sign.id === partner.id ? 'text-gold-200' : ''}`} title={sign.nameId}>
                    {sign.id}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {zodiacSigns.map((row, rowPosition) => (
                <tr key={row.id} className={row.id === selected.id ? 'bg-gold/5' : ''}>
                  <th scope="row" className={`sticky left-0 z-10 border-b border-r border-white/10 bg-navy-900 px-2 py-2 text-left font-medium ${row.id === selected.id ? 'text-gold-200' : 'text-slate-300'}`}>
                    {row.id}
                  </th>
                  {zodiacSigns.map((column, columnPosition) => {
                    const label = matrix[rowPosition]?.[columnPosition] ?? '—';
                    const isPair = row.id === selected.id && column.id === partner.id;
                    const isAxis = row.id === selected.id || column.id === selected.id || row.id === partner.id || column.id === partner.id;
                    return (
                      <td key={column.id} className={`border-b border-r border-white/5 px-1 py-2 ${isPair ? 'bg-gold/20 ring-1 ring-inset ring-gold/60' : isAxis ? 'bg-white/[0.04]' : ''}`}>
                        <Badge tone={toneForWesternLabel(label)} className="px-1.5 py-0.5 text-[10px]">{label}</Badge>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">Matriks ini menggunakan kategori elemen dan modalitas: “Selaras”, “Seimbang”, dan “Menantang”. Kategori adalah ringkasan tradisional, bukan penilaian terhadap hubungan nyata.</p>
      </Card>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Card>
          <CardHeader title="Astronomi versus astrologi" subtitle="Dua cara memandang langit yang sering tertukar." icon={<Telescope className="h-5 w-5" />} />
          <p className="text-sm leading-relaxed text-slate-300"><strong className="text-gold-200">Astronomi</strong> adalah cabang sains yang mengamati dan mengukur benda langit. Posisi Matahari pada kalkulator ini berasal dari perhitungan astronomi.</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300"><strong className="text-gold-200">Astrologi</strong> adalah tradisi yang memberi makna simbolik pada posisi langit. Tafsir zodiak tidak memiliki dukungan ilmiah sebagai penentu kepribadian atau masa depan.</p>
        </Card>
        <Card>
          <CardHeader title="Catatan budaya" subtitle="Mengapa ENSIKLOPEDIA ini menyajikan zodiak?" icon={<BookOpen className="h-5 w-5" />} />
          <p className="text-sm leading-relaxed text-slate-300">Zodiak masuk ke bahasa sehari-hari melalui sejarah panjang Mesopotamia, Yunani, dan Romawi. Menampilkannya sebagai bagian dari ensiklopedic budaya berarti menjaga cerita dan simbolnya, bukan membenarkan ramalan.</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{CULTURAL_DISCLAIMER}</p>
        </Card>
      </div>

      <Disclaimer className="mt-5" />
    </>
  );
}
