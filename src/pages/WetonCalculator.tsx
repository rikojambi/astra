import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, BookOpen, CalendarDays, Calculator, Download, Save, Sparkles, UsersRound } from 'lucide-react';
import { NeptuDiagram } from '@/components/charts/NeptuDiagram';
import type { NeptuDatum } from '@/components/charts/NeptuDiagram';
import { Badge, Button, Card, CardHeader, Disclaimer, Field, Input, PageHeader, StatCard } from '@/components/ui/primitives';
import { computeJavaneseDate } from '@/lib/calendar/javanese';
import type { JavaneseDateResult } from '@/lib/calendar/javanese';
import { CULTURAL_DISCLAIMER } from '@/lib/compatibility/engine';
import { wetonDays, wetonPasaran, getWetonProfile } from '@/lib/data/weton';
import { wetonInterpretations } from '@/lib/data/wetonInterpretations';
import { formatDateId, isValidISODate } from '@/lib/utils/date';
import { buildPdfReport } from '@/lib/utils/pdf';
import type { ReportSection } from '@/lib/utils/pdf';
import type { WetonProfile } from '@/types';

const PROFILE_STORAGE_KEY = 'astra-last-profile';

interface ReadingField {
  title: string;
  items: string[];
}

function readingFields(profile: WetonProfile): ReadingField[] {
  return [
    { title: 'Sifat positif', items: profile.positiveTraits },
    { title: 'Area pengembangan', items: profile.developmentTraits },
    { title: 'Potensi hidup', items: profile.lifePotentials },
    { title: 'Relasi sosial', items: profile.socialRelations },
    { title: 'Karier', items: profile.career },
    { title: 'Rezeki', items: profile.fortune },
    { title: 'Pasangan', items: profile.partner },
    { title: 'Tantangan', items: profile.challenges },
  ];
}

function Fact({ label, value }: { label: string; value: string | number | undefined }) {
  return (
    <div className="rounded-xl border border-white/10 bg-navy-950/40 px-3 py-2.5">
      <dt className="text-[11px] uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-200">{value === undefined || value === '' ? '—' : value}</dd>
    </div>
  );
}

function ReadingCard({ title, items }: ReadingField) {
  return (
    <Card className="p-4">
      <h3 className="font-display text-base text-gold-200">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">Belum ada catatan untuk bidang ini.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((item, index) => (
            <li key={`${title}-${index}`} className="flex gap-2.5 text-sm leading-relaxed text-slate-300">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-gold/10 text-[10px] text-gold-300">{index + 1}</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function WetonCalculator() {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('1990-01-01');
  const [birthTime, setBirthTime] = useState('');
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [result, setResult] = useState<JavaneseDateResult | null>(null);

  const profile = result ? getWetonProfile(result.dayId, result.pasaranId) : undefined;
  const related = profile
    ? wetonInterpretations.filter((interpretation) => interpretation.wetonId === profile.id)
    : [];
  const day = result ? wetonDays[result.dayId] : undefined;
  const pasaran = result ? wetonPasaran[result.pasaranId] : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveMessage('');
    if (!isValidISODate(birthDate)) {
      setResult(null);
      setError('Tanggal lahir harus berupa tanggal ISO yang valid (YYYY-MM-DD).');
      return;
    }
    try {
      setResult(computeJavaneseDate(birthDate));
      setError('');
    } catch (cause) {
      setResult(null);
      setError(cause instanceof Error ? cause.message : 'Tanggal tidak dapat dihitung dengan kalender Jawa.');
    }
  }

  function handleSave() {
    if (!result) {
      setSaveMessage('Hitung weton terlebih dahulu sebelum menyimpan profil.');
      return;
    }
    try {
      localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({
          name: name.trim(),
          birthDate,
          birthTime,
          weton: result.weton,
          totalNeptu: result.totalNeptu,
        }),
      );
      setSaveMessage('Profil dasar tersimpan di perangkat ini.');
    } catch {
      setSaveMessage('Profil tidak dapat disimpan pada perangkat ini.');
    }
  }

  function handlePdf() {
    if (!result) return;
    const toSection = (field: ReadingField): ReportSection => ({
      heading: field.title,
      paragraphs: [],
      bullets: field.items,
    });
    const sections: ReportSection[] = [
      {
        heading: 'Data input',
        paragraphs: [
          `Nama: ${name.trim() || 'tidak diisi'}`,
          `Tanggal lahir: ${formatDateId(result.iso)} (${result.iso})`,
          `Jam lahir: ${birthTime || 'tidak diisi'}`,
        ],
      },
      {
        heading: 'Kalender Jawa',
        paragraphs: [
          `Hari Gregorian: ${result.dayName}; padinan: ${result.padinan}; pasaran: ${result.pasaran}.`,
          `Weton: ${result.weton}. Wuku: ${result.wuku}; hari pawukon ke-${result.pawukonDay}.`,
          `Dina ${result.dina} wulan ${result.wulan}, tahun AJ ${result.ajYear}, taun ${result.taun}, windu ${result.windu}, lambang ${result.lambang}, kurup ${result.kurup}.`,
          result.nobleDay ? `Dina mulya: ${result.nobleDay}.` : 'Tidak ada dina mulya yang tercatat untuk tanggal ini.',
        ],
      },
      {
        heading: 'Neptu',
        paragraphs: [
          `Neptu hari ${result.neptuDay} + neptu pasaran ${result.neptuPasaran} = total ${result.totalNeptu}.`,
          `Pancawara ${result.pancawara}, saptawara ${result.saptawara}, sadwara ${result.sadwara}, astawara ${result.hastawara}, dasawara ${result.dasawara}, sangawara ${result.sangawara}.`,
          result.speculative || result.kurupSpeculative
            ? 'Catatan: hasil ini bersifat spekulatif karena berada di luar batas penanggalan yang didefinisikan atau memakai kurup spekulatif.'
            : 'Hasil berada dalam rentang penanggalan yang didefinisikan.',
        ],
      },
    ];
    if (profile) {
      sections.push({
        heading: `Bacaan tradisi — ${profile.title}`,
        paragraphs: [profile.summary],
      });
      sections.push(...readingFields(profile).map(toSection));
    }
    if (related.length > 0) {
      sections.push({
        heading: 'Bacaan aliran terkait',
        paragraphs: related.map((item) => `${item.school} (${item.domain}): ${item.text}`),
      });
    }
    sections.push({
      heading: 'Sumber dan keterangan',
      paragraphs: [
        CULTURAL_DISCLAIMER,
        `Sumber data weton: ${(profile?.sourceIds ?? []).join(', ') || 'tidak tercantum'}.`,
      ],
    });
    buildPdfReport(`weton-${profile?.id ?? 'hasil'}.pdf`, `Hasil Hitung Weton — ${result.weton}`, sections);
  }

  const chartData: NeptuDatum[] = result
    ? [
        { label: 'Hari', value: result.neptuDay, color: '#e2ad47' },
        { label: 'Pasaran', value: result.neptuPasaran, color: '#a78bfa' },
        { label: 'Total', value: result.totalNeptu, color: '#38bdf8' },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Kalender Jawa · Weton"
        title="Kalkulator Weton"
        description="Hitung weton dari tanggal lahir Gregorian menggunakan konversi kalender Sultan Agungan, lalu lihat neptu, wuku, dan bacaan tradisinya."
        action={
          <Link to="/weton/encyclopedia" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-gold/30 px-4 py-2 text-sm text-gold-200 transition hover:bg-gold/10">
            <BookOpen className="h-4 w-4" /> Ensiklopedia weton
          </Link>
        }
      />

      <Card>
        <CardHeader
          title="Data kelahiran"
          subtitle="Nama dan jam lahir bersifat opsional; weton ditentukan oleh hari dan pasaran tanggal lahir."
          icon={<Calculator className="h-5 w-5" />}
        />
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4" noValidate>
          <Field label="Nama (opsional)">
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nama atau sebutan" />
          </Field>
          <Field label="Tanggal lahir" hint="Format YYYY-MM-DD">
            <Input type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} required />
          </Field>
          <Field label="Jam lahir (opsional)">
            <Input type="time" value={birthTime} onChange={(event) => setBirthTime(event.target.value)} />
          </Field>
          <div className="flex items-end">
            <Button type="submit" className="w-full"><Calculator className="h-4 w-4" /> Hitung</Button>
          </div>
        </form>
        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-rose-400/30 bg-rose-400/10 px-3.5 py-2.5 text-sm text-rose-200">{error}</p>
        )}
        {!result && !error && (
          <p className="mt-4 text-xs text-slate-500">Contoh awal: 1990-01-01. Tekan Hitung untuk melihat hasil konversi.</p>
        )}
      </Card>

      {result && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Weton" value={result.weton} caption={`${result.dayName} · ${result.pasaran}`} />
            <StatCard label="Total neptu" value={result.totalNeptu} caption={`${result.neptuDay} (hari) + ${result.neptuPasaran} (pasaran)`} />
            <StatCard label="Wuku" value={result.wuku} caption={`Hari pawukon ke-${result.pawukonDay}`} />
          </div>

          {(result.speculative || result.kurupSpeculative) && (
            <div role="status" className="flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-400/10 p-4 text-sm text-amber-100">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <div>
                <p className="font-semibold text-amber-200">Hasil spekulatif</p>
                <p className="mt-1 leading-relaxed">
                  Konversi setelah 25 Agustus 2052 atau pada kurup yang belum didefinisikan secara resmi hanya bersifat estimasi. Gunakan hasil ini sebagai refleksi budaya, bukan kepastian.
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Kalender Jawa" subtitle="Hari, pasaran, dan posisi dalam siklus Jawa." icon={<CalendarDays className="h-5 w-5" />} />
              <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <Fact label="Hari Gregorian" value={result.dayName} />
                <Fact label="Padinan" value={result.padinan} />
                <Fact label="Pasaran" value={result.pasaran} />
                <Fact label="Weton" value={result.weton} />
                <Fact label="Wuku" value={result.wuku} />
                <Fact label="Hari pawukon" value={`${result.pawukonDay} / 210`} />
                <Fact label="Dina" value={result.dina} />
                <Fact label="Wulan" value={result.wulan} />
                <Fact label="Tahun AJ" value={result.ajYear} />
                <Fact label="Taun" value={result.taun} />
                <Fact label="Windu" value={result.windu} />
                <Fact label="Lambang" value={result.lambang} />
                <Fact label="Kurup" value={result.kurup} />
                <Fact label="Dina mulya" value={result.nobleDay} />
                <Fact label="Spekulatif" value={result.speculative || result.kurupSpeculative ? 'Ya' : 'Tidak'} />
              </dl>
            </Card>

            <Card>
              <CardHeader title="Neptu dan siklus pendek" subtitle="Angka neptu dan siklus pendek dalam tradisi Jawa." icon={<Sparkles className="h-5 w-5" />} />
              <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <Fact label="Neptu hari" value={result.neptuDay} />
                <Fact label="Neptu pasaran" value={result.neptuPasaran} />
                <Fact label="Total neptu" value={result.totalNeptu} />
                <Fact label="Pancawara" value={result.pancawara} />
                <Fact label="Saptawara" value={result.saptawara} />
                <Fact label="Sadwara" value={result.sadwara} />
                <Fact label="Astawara" value={result.hastawara} />
                <Fact label="Dasawara" value={result.dasawara} />
                <Fact label="Sangawara" value={result.sangawara} />
                <Fact label="Lambang hari" value={day?.symbol} />
                <Fact label="Krama pasaran" value={pasaran?.krama} />
                <Fact label="Unsur pasaran" value={pasaran?.element} />
              </dl>
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Diagram neptu</p>
                <NeptuDiagram data={chartData} height={220} />
                <p className="mt-1 text-[11px] text-slate-500">Total dapat melebihi batas sumbu diagram; angka pasti ditampilkan pada kartu di atas.</p>
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader
              title={profile ? profile.title : 'Profil weton belum tersedia'}
              subtitle={profile?.summary ?? 'Kombinasi weton ini belum memiliki profil interpretasi.'}
              icon={<BookOpen className="h-5 w-5" />}
            />
            {profile && (
              <>
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <Badge tone="gold">Total neptu {profile.totalNeptu}</Badge>
                  <Badge tone="caution">{profile.verification ?? 'verifikasi tidak tercantum'}</Badge>
                  <Link to={`/weton/${profile.id}`} className="inline-flex items-center gap-1 text-xs text-gold-300 hover:text-gold-200">
                    Lihat detail lengkap <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  {readingFields(profile).map((field) => <ReadingCard key={field.title} {...field} />)}
                </div>
              </>
            )}
          </Card>

          <Card>
            <CardHeader
              title="Bacaan aliran terkait"
              subtitle="Catatan dari beberapa aliran pembacaan primbon yang tersedia untuk weton ini."
              icon={<UsersRound className="h-5 w-5" />}
            />
            {related.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada catatan aliran tambahan untuk kombinasi weton ini.</p>
            ) : (
              <div className="grid gap-3 lg:grid-cols-2">
                {related.map((interpretation) => (
                  <div key={interpretation.id} className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="neutral">{interpretation.school}</Badge>
                      <Badge tone="gold">{interpretation.domain}</Badge>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{interpretation.text}</p>
                    <p className="mt-3 text-[11px] text-slate-500">Sumber: {interpretation.sourceIds.join(', ') || 'tidak tercantum'}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-200">Simpan hasil atau unduh laporan</p>
              <p className="text-xs text-slate-500">Data disimpan hanya di perangkat ini. Laporan PDF berisi hasil konversi dan bacaan tradisi.</p>
              {saveMessage && <p role="status" className="text-xs text-emerald-300">{saveMessage}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={handleSave}><Save className="h-4 w-4" /> Simpan ke profil</Button>
              <Button onClick={handlePdf}><Download className="h-4 w-4" /> Unduh PDF</Button>
            </div>
          </Card>
        </div>
      )}

      <Disclaimer />
      <p className="px-1 text-xs leading-relaxed text-slate-500">{CULTURAL_DISCLAIMER}</p>
    </div>
  );
}
