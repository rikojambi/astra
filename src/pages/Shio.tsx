import { useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  Coins,
  Download,
  Heart,
  Landmark,
  Orbit,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, Disclaimer, Field, Input, PageHeader, Select } from '@/components/ui/primitives';
import { Wheel, type WheelSegment } from '@/components/charts/Wheel';
import { chineseZodiac } from '@/lib/data/chineseZodiac';
import { chineseElements } from '@/lib/data/elements';
import { computeChineseProfile, nextChineseNewYear, type ChineseProfile } from '@/lib/calendar/chinese';
import { buildChineseMatrix, CULTURAL_DISCLAIMER } from '@/lib/compatibility/engine';
import { buildPdfReport, type ReportSection } from '@/lib/utils/pdf';
import { formatDateId, isValidISODate, parseClock } from '@/lib/utils/date';
import type { ChineseElement, ChineseZodiac } from '@/types';

type Tone = 'good' | 'neutral' | 'caution' | 'gold';

function toneForChineseLabel(label: string): Tone {
  if (label.startsWith('San He') || label.startsWith('Liu He')) return 'good';
  if (label.startsWith('Clash') || label.startsWith('Harm')) return 'caution';
  return 'neutral';
}

function namesFromIds(ids: string[]): string[] {
  return ids.map((id) => chineseZodiac.find((animal) => animal.id === id)?.nameId ?? id);
}

function elementFor(profile: ChineseProfile | undefined): ChineseElement | undefined {
  return profile ? chineseElements.find((element) => element.id === profile.elementId) : undefined;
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

function buildShioSections(animal: ChineseZodiac, profile: ChineseProfile | undefined, cnyDates: string[]): ReportSection[] {
  const element = elementFor(profile);
  return [
    {
      heading: 'Identitas shio',
      paragraphs: [
        `${animal.nameId} — ${animal.mandarin} (${animal.pinyin}), urutan ke-${animal.order}.`,
        `Cabang bumi: ${animal.branch}. Unsur tradisional: ${animal.element}. Tahun Gregorian perkiraan: ${animal.years.join(', ')}.`,
        `Simbol: ${animal.symbol}.`,
      ],
    },
    { heading: 'Sifat dan potensi', paragraphs: [], bullets: [
      ...animal.traits.map((item) => `Sifat: ${item}`),
      ...animal.positives.map((item) => `Kekuatan: ${item}`),
      ...animal.challenges.map((item) => `Tantangan: ${item}`),
    ] },
    { heading: 'Sosial, karier, dan keuangan', paragraphs: [
      `Sosial: ${animal.social}`,
      `Karier: ${animal.career}`,
      `Keuangan: ${animal.finance}`,
      `Shio yang secara tradisional serasi: ${namesFromIds(animal.compatible).join(', ') || '-'}.`,
      `Shio yang dianggap kurang serasi: ${namesFromIds(animal.incompatible).join(', ') || '-'}.`,
    ] },
    { heading: 'Mitologi dan sejarah', paragraphs: [
      `Mitologi: ${animal.mythology}`,
      `Kisah asal: ${animal.originStory}`,
      `Sejarah: ${animal.history}`,
    ], bullets: animal.facts.map((fact) => `Fakta: ${fact}`) },
    {
      heading: 'Perhitungan tanggal (jika diisi)',
      paragraphs: profile ? [
        `Tanggal Masehi: ${profile.iso}. Tanggal lunar: ${profile.lunarDate}.`,
        `Gan-Zhi tahun: ${profile.ganZhiYear}. Shio: ${profile.animalName}. Unsur: ${profile.elementName}${element ? ` (${element.nameId}, ${element.pinyin})` : ''}.`,
        `Tahun Baru Imlek: ${profile.chineseNewYearISO}. Sebelum Imlek: ${profile.beforeChineseNewYear ? 'ya' : 'tidak'}.`,
        `Empat pilar BaZi: tahun ${profile.baZi?.year ?? '-'}, bulan ${profile.baZi?.month ?? '-'}, hari ${profile.baZi?.day ?? '-'}, jam ${profile.baZi?.hour ?? 'tidak tersedia (jam lahir tidak diisi)'}.`,
        `Lima tanggal Imlek berikutnya: ${cnyDates.join(', ') || '-'}.`,
      ] : ['Tanggal lahir tidak diisi, sehingga perhitungan lunar dan BaZi tidak ditampilkan.'],
    },
    { heading: 'Sumber dan batasan', paragraphs: [
      `ID sumber: ${(animal.sourceIds ?? []).join(', ') || 'tidak tercantum'}.`,
      'Penanggalan lunar dan Gan-Zhi dihitung dengan pustaka kalender; makna shio adalah tafsir tradisional, bukan prediksi ilmiah.',
      CULTURAL_DISCLAIMER,
    ] },
  ];
}

export default function Shio() {
  const [searchParams] = useSearchParams();
  const requestedAnimal = searchParams.get('animal');
  const [selectedId, setSelectedId] = useState(() =>
    chineseZodiac.some((animal) => animal.id === requestedAnimal) ? requestedAnimal! : 'rat',
  );
  const [partnerId, setPartnerId] = useState('ox');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const selected = chineseZodiac.find((animal) => animal.id === selectedId) ?? chineseZodiac[0];
  const partner = chineseZodiac.find((animal) => animal.id === partnerId) ?? chineseZodiac[1];
  const segments: WheelSegment[] = chineseZodiac.map((animal) => ({
    id: animal.id,
    label: animal.nameId,
    symbol: animal.symbol,
    color: chineseElements.find((element) => element.id === animal.element.toLowerCase())?.color,
  }));
  const matrix = useMemo(() => buildChineseMatrix(), []);
  const rowIndex = Math.max(0, chineseZodiac.findIndex((animal) => animal.id === selected.id));
  const colIndex = Math.max(0, chineseZodiac.findIndex((animal) => animal.id === partner.id));
  const dateValid = isValidISODate(date);
  const clock = parseClock(time || undefined);
  const profile = useMemo(() => {
    if (!dateValid) return undefined;
    return computeChineseProfile(date, clock.known ? clock.hours : undefined, clock.known ? clock.minutes : undefined);
  }, [dateValid, date, clock.known, clock.hours, clock.minutes]);
  const cnyDates = useMemo(() => (dateValid ? nextChineseNewYear(date, 5) : []), [dateValid, date]);
  const calculatedElement = elementFor(profile);
  const pairLabel = matrix[rowIndex]?.[colIndex] ?? '—';

  const exportPdf = () => buildPdfReport(`shio-${selected.id}.pdf`, `Profil Shio ${selected.nameId}`, buildShioSections(selected, profile, cnyDates));
  const selectedElement = chineseElements.find((element) => element.id === selected.element.toLowerCase());

  return (
    <>
      <PageHeader
        eyebrow="Zodiak Tiongkok"
        title="Shio: dua belas cabang bumi"
        description="Kenali dua belas shio, siklus Wu Xing, dan penanggalan Imlek. Perhitungan memakai kalender lunar; makna dan relasi shio tetap merupakan kepercayaan tradisional."
        action={<Button variant="outline" onClick={exportPdf}><Download className="h-4 w-4" /> Ekspor PDF</Button>}
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card>
          <CardHeader title="Roda shio interaktif" subtitle="Pilih shio untuk melihat profil dan cerita asalnya." icon={<Orbit className="h-5 w-5" />} />
          <Wheel segments={segments} activeId={selected.id} onSelect={setSelectedId} size={440} />
          <p className="mt-3 text-center text-xs text-slate-500">Urutan mengikuti perlombaan dua belas hewan dalam cerita rakyat Tiongkok.</p>
        </Card>

        <Card>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <CardHeader title={`${selected.nameId} (${selected.mandarin})`} subtitle={`${selected.pinyin} — shio ke-${selected.order}`} icon={<Sparkles className="h-5 w-5" />} />
            <Button variant="ghost" onClick={exportPdf}><Download className="h-4 w-4" /> PDF profil</Button>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <Fact label="Mandarin" value={selected.mandarin} />
            <Fact label="Pinyin" value={selected.pinyin} />
            <Fact label="Urutan" value={`Ke-${selected.order}`} />
            <Fact label="Cabang bumi" value={selected.branch} />
            <Fact label="Unsur" value={selected.element} />
            <Fact label="Nama Inggris" value={selected.name} />
          </div>
          {selectedElement && (
            <div className="mt-3 rounded-xl border border-gold/20 bg-gold/5 p-3.5 text-xs leading-relaxed text-slate-300">
              <strong className="text-gold-200">Wu Xing {selectedElement.nameId}:</strong> {selectedElement.pinyin} · {selectedElement.season} · {selectedElement.direction}. {selectedElement.yinYangNotes}
            </div>
          )}
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <ListBlock title="Tahun Gregorian perkiraan" items={selected.years.map(String)} icon={<CalendarDays className="h-4 w-4" />} />
            <ListBlock title="Sifat" items={selected.traits} icon={<Star className="h-4 w-4" />} />
            <ListBlock title="Kekuatan" items={selected.positives} icon={<Sparkles className="h-4 w-4" />} />
            <ListBlock title="Tantangan" items={selected.challenges} icon={<AlertTriangle className="h-4 w-4" />} />
            <ProseBlock title="Kehidupan sosial" text={selected.social} icon={<Users className="h-4 w-4" />} />
            <ProseBlock title="Karier" text={selected.career} icon={<Landmark className="h-4 w-4" />} />
            <ProseBlock title="Keuangan" text={selected.finance} icon={<Coins className="h-4 w-4" />} />
            <ListBlock title="Cenderung serasi" items={namesFromIds(selected.compatible)} icon={<Heart className="h-4 w-4" />} />
            <ListBlock title="Cenderung kurang serasi" items={namesFromIds(selected.incompatible)} icon={<AlertTriangle className="h-4 w-4" />} />
            <ProseBlock title="Mitologi" text={selected.mythology} icon={<BookOpen className="h-4 w-4" />} />
            <ProseBlock title="Kisah asal" text={selected.originStory} icon={<BookOpen className="h-4 w-4" />} />
            <ProseBlock title="Sejarah" text={selected.history} icon={<BookOpen className="h-4 w-4" />} />
            <ListBlock title="Fakta" items={selected.facts} icon={<Star className="h-4 w-4" />} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-slate-500">ID sumber:</span>
            {(selected.sourceIds ?? []).map((sourceId) => <Badge key={sourceId} tone="neutral">{sourceId}</Badge>)}
          </div>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader title="Tanggal lahir, Imlek, dan BaZi" subtitle="Shio mengikuti Tahun Baru Imlek, bukan 1 Januari." icon={<CalendarDays className="h-5 w-5" />} />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Tanggal lahir (Masehi)" hint="Format YYYY-MM-DD">
            <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>
          <Field label="Jam lahir (opsional)" hint="Diperlukan untuk pilar jam dalam BaZi">
            <Input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
          </Field>
        </div>
        {date.length > 0 && !dateValid && <p className="mt-3 text-xs text-amber-300">Tanggal lahir tidak valid.</p>}
        {profile && (
          <>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <Fact label="Tanggal lunar" value={profile.lunarDate} />
              <Fact label="Gan-Zhi tahun" value={profile.ganZhiYear} />
              <Fact label="Shio" value={profile.animalName} />
              <Fact label="Unsur tahun" value={`${profile.elementName}${calculatedElement ? ` / ${calculatedElement.nameId}` : ''}`} />
            </div>
            <div className="mt-4 rounded-xl border border-white/10 bg-navy-950/40 p-4">
              <h3 className="text-sm font-semibold text-gold-200">Empat pilar BaZi</h3>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                <Fact label="Pilar tahun" value={profile.baZi?.year ?? '-'} />
                <Fact label="Pilar bulan" value={profile.baZi?.month ?? '-'} />
                <Fact label="Pilar hari" value={profile.baZi?.day ?? '-'} />
                <div className="rounded-xl border border-white/10 bg-navy-950/40 p-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-500">Pilar jam</p>
                  {profile.baZi?.hour ? (
                    <p className="mt-1 text-sm font-medium text-slate-200">{profile.baZi.hour}</p>
                  ) : (
                    <div className="mt-1.5">
                      <Badge tone="caution">Tidak tersedia</Badge>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-amber-100/80">Jam lahir tidak diisi, sehingga pilar jam tidak dapat dihitung.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
                <h3 className="text-sm font-semibold text-gold-200">Tahun Baru Imlek</h3>
                <p className="mt-2 text-sm text-slate-300">Imlek tahun lunar ini jatuh pada {formatDateId(profile.chineseNewYearISO)}.</p>
                {profile.beforeChineseNewYear && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-400/25 bg-amber-400/5 p-3 text-xs leading-relaxed text-amber-100/85">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <p>Tanggal ini berada <strong>sebelum Imlek</strong> tahun lunar bersangkutan. Penentuan shio dan Gan-Zhi tahun memakai batas Imlek, bukan 1 Januari, jadi periksa kembali tahun lunar yang dimaksud.</p>
                  </div>
                )}
                {profile.festivals.length > 0 && (
                  <p className="mt-3 text-xs text-slate-500">Perayaan pada tanggal ini: {profile.festivals.join(', ')}.</p>
                )}
              </div>
              <div className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
                <h3 className="text-sm font-semibold text-gold-200">Lima Imlek berikutnya</h3>
                <ol className="mt-2 space-y-1.5 text-sm text-slate-300">
                  {cnyDates.map((iso, index) => <li key={iso}>{index + 1}. {formatDateId(iso)}</li>)}
                </ol>
              </div>
            </div>
          </>
        )}
      </Card>

      <Card className="mt-5">
        <CardHeader title="Lima unsur Wu Xing" subtitle="Siklus saling menghasilkan (sheng) dan saling menguasai (ke)." icon={<Sparkles className="h-5 w-5" />} />
        <div className="grid gap-2 text-xs text-slate-300 sm:grid-cols-2">
          <p><strong className="text-gold-200">Siklus menghasilkan:</strong> Kayu → Api → Tanah → Logam → Air → Kayu.</p>
          <p><strong className="text-gold-200">Siklus menguasai:</strong> Kayu → Tanah → Air → Api → Logam → Kayu.</p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {chineseElements.map((element) => (
            <div key={element.id} className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg text-gold-200">{element.character} {element.nameId}</h3>
                  <p className="text-xs text-slate-500">{element.name} · {element.pinyin}</p>
                </div>
                <Badge tone={profile?.elementId === element.id ? 'gold' : 'neutral'}>{element.direction}</Badge>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300"><strong className="text-gold-300">Musim:</strong> {element.season}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-300"><strong className="text-gold-300">Menghasilkan:</strong> {element.productive}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-300"><strong className="text-gold-300">Menguasai:</strong> {element.controlling}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-400"><strong className="text-gold-300">Yin–Yang:</strong> {element.yinYangNotes}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">Siklus ini adalah kerangka interpretasi tradisional, bukan hukum alam yang terukur.</p>
      </Card>

      <Card className="mt-5">
        <CardHeader title="Matriks relasi shio" subtitle="Baris dan kolom memakai ID shio; nilai dari buildChineseMatrix()." icon={<Users className="h-5 w-5" />} />
        <div className="mb-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Shio pertama">
              <Select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
                {chineseZodiac.map((animal) => <option key={animal.id} value={animal.id}>{animal.id} — {animal.nameId}</option>)}
              </Select>
            </Field>
            <Field label="Shio pasangan">
              <Select value={partnerId} onChange={(event) => setPartnerId(event.target.value)}>
                {chineseZodiac.map((animal) => <option key={animal.id} value={animal.id}>{animal.id} — {animal.nameId}</option>)}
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
                {chineseZodiac.map((animal) => (
                  <th scope="col" key={animal.id} className={`border-b border-white/10 px-1.5 py-2 font-medium ${animal.id === selected.id || animal.id === partner.id ? 'text-gold-200' : ''}`} title={animal.nameId}>
                    {animal.id}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chineseZodiac.map((row, rowPosition) => (
                <tr key={row.id} className={row.id === selected.id ? 'bg-gold/5' : ''}>
                  <th scope="row" className={`sticky left-0 z-10 border-b border-r border-white/10 bg-navy-900 px-2 py-2 text-left font-medium ${row.id === selected.id ? 'text-gold-200' : 'text-slate-300'}`}>
                    {row.id}
                  </th>
                  {chineseZodiac.map((column, columnPosition) => {
                    const label = matrix[rowPosition]?.[columnPosition] ?? '—';
                    const isPair = row.id === selected.id && column.id === partner.id;
                    const isAxis = row.id === selected.id || column.id === selected.id || row.id === partner.id || column.id === partner.id;
                    return (
                      <td key={column.id} className={`border-b border-r border-white/5 px-1 py-2 ${isPair ? 'bg-gold/20 ring-1 ring-inset ring-gold/60' : isAxis ? 'bg-white/[0.04]' : ''}`}>
                        <Badge tone={toneForChineseLabel(label)} className="px-1.5 py-0.5 text-[10px]">{label}</Badge>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">Relasi San He, Liu He, Clash, dan Harm berasal dari posisi cabang bumi dalam siklus dua belas. Kategori ini tidak menilai kualitas hubungan nyata.</p>
      </Card>

      <Disclaimer className="mt-5" />
    </>
  );
}
