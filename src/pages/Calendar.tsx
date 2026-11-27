import { useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  Download,
  Info,
  Moon,
  RefreshCw,
  Sun,
  TriangleAlert,
  WandSparkles,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, Disclaimer, Field, Input, PageHeader, Select } from '@/components/ui/primitives';
import { cn } from '@/lib/utils/cn';
import { getCosmicDay } from '@/lib/calendar/daily';
import {
  JAVANESE_DEFINED_LIMIT_ISO,
  JAVANESE_EPOCH_ISO,
  computeJavaneseDate,
  javaneseToGregorian,
} from '@/lib/calendar/javanese';
import { computeChineseProfile, nextChineseNewYear } from '@/lib/calendar/chinese';
import { wukuList } from '@/lib/data/elements';
import { daysInMonth, formatDateId, monthLabel, parseDateParts, todayISO, weekdayIndex } from '@/lib/utils/date';
import { buildPdfReport } from '@/lib/utils/pdf';

type ViewKey = 'masehi' | 'jawa' | 'imlek';

const WULAN_NAMES = [
  'Sura', 'Sapar', 'Mulud', 'Bakdamulud', 'Jumadilawal', 'Jumadilakir',
  'Rejeb', 'Ruwah', 'Pasa', 'Sawal', 'Dulkangidah', 'Besar',
] as const;
const WEEKDAY_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const ELEMENT_ID: Record<string, string> = { Fire: 'Api', Earth: 'Tanah', Air: 'Udara', Water: 'Air' };

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function shiftMonth(monthISO: string, delta: number): string {
  const parts = parseDateParts(`${monthISO}-01`);
  const year = parts?.year ?? 1970;
  const month = parts?.month ?? 1;
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Perhitungan tidak dapat diselesaikan.';
}

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl border border-white/5 bg-navy-950/40 p-3">
      <p className="text-[11px] uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-slate-200">{value}</p>
    </div>
  );
}

function Warning({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-400/5 p-3.5 text-xs leading-relaxed text-amber-100/85">
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
      <p>{children}</p>
    </div>
  );
}

function MonthNav({ monthISO, label, onChange }: { monthISO: string; label: string; onChange: (value: string) => void }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <Button variant="ghost" onClick={() => onChange(shiftMonth(monthISO, -1))} aria-label="Bulan sebelumnya">
        <ChevronLeft className="h-4 w-4" />
        <span className="hidden sm:inline">Sebelumnya</span>
      </Button>
      <p className="font-display text-lg text-gold-200">{label}</p>
      <Button variant="ghost" onClick={() => onChange(shiftMonth(monthISO, 1))} aria-label="Bulan berikutnya">
        <span className="hidden sm:inline">Berikutnya</span>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

function GregorianView({
  monthISO,
  selectedISO,
  onMonthChange,
  onSelect,
  targetWuku,
}: {
  monthISO: string;
  selectedISO: string;
  onMonthChange: (value: string) => void;
  onSelect: (iso: string) => void;
  targetWuku: (typeof wukuList)[number] | null;
}) {
  const parts = parseDateParts(`${monthISO}-01`);
  const year = parts?.year ?? 1970;
  const month = parts?.month ?? 1;
  const days = useMemo(() => {
    return Array.from({ length: daysInMonth(year, month) }, (_, index) => {
      const iso = `${monthISO}-${pad(index + 1)}`;
      try {
        return { iso, day: index + 1, javanese: computeJavaneseDate(iso) };
      } catch {
        return { iso, day: index + 1, javanese: null };
      }
    });
  }, [monthISO, month, year]);
  const leading = weekdayIndex(`${monthISO}-01`);
  const matched = targetWuku ? days.filter((item) => item.javanese?.wuku === targetWuku.name).length : 0;

  return (
    <Card>
      <CardHeader
        title="Tampilan bulan Masehi"
        subtitle="Klik tanggal untuk memuat seluruh data kalender pada hari tersebut."
        icon={<CalendarDays className="h-5 w-5" />}
      />
      <MonthNav monthISO={monthISO} label={`${monthLabel(month)} ${year}`} onChange={onMonthChange} />
      {targetWuku && (
        <p className="mb-3 text-xs text-slate-400">
          Menyoroti <span className="font-semibold text-gold-300">Wuku {targetWuku.name}</span>: {matched} hari ditemukan pada bulan ini.
        </p>
      )}
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:gap-2 sm:text-xs">
        {WEEKDAY_SHORT.map((day) => <span key={day} className="py-1">{day}</span>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-2">
        {Array.from({ length: leading }, (_, index) => <div key={`blank-${index}`} aria-hidden="true" />)}
        {days.map((item) => {
          const isSelected = item.iso === selectedISO;
          const isWukuMatch = Boolean(targetWuku && item.javanese?.wuku === targetWuku.name);
          return (
            <button
              key={item.iso}
              type="button"
              onClick={() => onSelect(item.iso)}
              title={item.javanese ? `${formatDateId(item.iso)} — ${item.javanese.weton} — Wuku ${item.javanese.wuku}` : formatDateId(item.iso)}
              className={cn(
                'flex min-h-[58px] flex-col items-center justify-start gap-1 rounded-lg border p-1 text-left transition sm:min-h-[76px] sm:p-2',
                isSelected ? 'border-gold/60 bg-gold/15 ring-1 ring-gold/30' : 'border-white/8 bg-navy-950/40 hover:border-gold/30',
                isWukuMatch && !isSelected && 'border-cosmic-400/50 bg-cosmic-500/10',
              )}
            >
              <span className={cn('text-xs font-semibold sm:text-sm', isSelected ? 'text-gold-200' : 'text-slate-300')}>{item.day}</span>
              {item.javanese ? (
                <>
                  <Badge tone="neutral" className="px-1.5 py-0 text-[9px] sm:text-[10px]">
                    {item.javanese.dayName.slice(0, 3)} {item.javanese.pasaran.slice(0, 3)}
                  </Badge>
                  <span className="hidden text-[9px] text-slate-500 sm:block">{item.javanese.wuku.slice(0, 8)}</span>
                </>
              ) : (
                <span className="text-[9px] text-slate-600">di luar rentang</span>
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
        Badan kuning menandai tanggal terpilih{targetWuku ? '; badan ungu menandai wuku yang dicari' : ''}. Weton dan wuku dihitung dengan algoritma yang sama seperti panel detail.
      </p>
    </Card>
  );
}

function JavaneseView({
  ajYear,
  selectedISO,
  onAjYearChange,
  onSelect,
}: {
  ajYear: number;
  selectedISO: string;
  onAjYearChange: (year: number) => void;
  onSelect: (iso: string) => void;
}) {
  const months = useMemo(() => {
    return WULAN_NAMES.map((name, wulanIndex) => {
      const days = Array.from({ length: 30 }, (_, index) => {
        const dina = index + 1;
        try {
          const iso = javaneseToGregorian({ ajYear, wulanIndex, dina });
          return { dina, iso, speculative: iso > JAVANESE_DEFINED_LIMIT_ISO };
        } catch {
          return { dina, iso: null, speculative: false };
        }
      });
      return { name, wulanIndex, days };
    });
  }, [ajYear]);

  return (
    <Card>
      <CardHeader
        title="Tampilan bulan dan tahun Jawa"
        subtitle="Setiap kombinasi wulan dan dina dikonversi memakai javaneseToGregorian dengan tabel kurup Beauducel."
        icon={<Moon className="h-5 w-5" />}
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,220px)_1fr] sm:items-end">
        <Field label="Tahun Jawa (AJ)" hint="Rentang tabel: 1555 AJ sampai 2286 AJ.">
          <Input
            type="number"
            min={1555}
            max={2286}
            value={ajYear}
            onChange={(event) => {
              const value = Number(event.target.value);
              if (Number.isFinite(value) && value >= 1555 && value <= 2286) onAjYearChange(value);
            }}
          />
        </Field>
        <p className="text-xs leading-relaxed text-slate-500 sm:pb-3">
          Wulan yang tersedia: {WULAN_NAMES.length} bulan. Sebagian wulan hanya memiliki 29 hari; tombah ke-30 ditandai tidak tersedia.
        </p>
      </div>
      <Warning>
        Kalender Sultan Agungan terdefinisi sampai {formatDateId(JAVANESE_DEFINED_LIMIT_ISO)}. Tanggal setelah batas itu dan kurup kelima ke atas bersifat spekulatif, bukan kepastian resmi.
      </Warning>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {months.map((month) => (
          <div key={month.name} className="rounded-xl border border-white/8 bg-navy-950/40 p-3">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="font-display text-base text-gold-200">{month.name}</p>
              <Badge tone="neutral">{month.wulanIndex + 1}/12</Badge>
            </div>
            <div className="grid grid-cols-6 gap-1 sm:grid-cols-10">
              {month.days.map((day) => (
                <button
                  key={day.dina}
                  type="button"
                  disabled={!day.iso}
                  onClick={() => day.iso && onSelect(day.iso)}
                  title={day.iso ? `${day.dina} ${month.name} ${ajYear} AJ = ${formatDateId(day.iso)}` : `Hari ke-${day.dina} tidak tersedia`}
                  className={cn(
                    'grid h-8 place-items-center rounded-md border text-[11px] transition',
                    !day.iso && 'cursor-not-allowed border-white/5 bg-white/[0.02] text-slate-700',
                    day.iso && day.iso === selectedISO && 'border-gold/60 bg-gold/20 font-semibold text-gold-200',
                    day.iso && day.iso !== selectedISO && day.speculative && 'border-amber-400/30 bg-amber-400/10 text-amber-200',
                    day.iso && day.iso !== selectedISO && !day.speculative && 'border-white/10 bg-white/5 text-slate-300 hover:border-gold/30',
                  )}
                >
                  {day.dina}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[11px] text-slate-500">Tanggal berlabel kuning menandai hari yang sedang ditinjau; tanggal berlabel jingga berada di luar batas kurup terdefinisi.</p>
    </Card>
  );
}

function ChineseView({
  monthISO,
  selectedISO,
  onMonthChange,
  onSelect,
}: {
  monthISO: string;
  selectedISO: string;
  onMonthChange: (value: string) => void;
  onSelect: (iso: string) => void;
}) {
  const parts = parseDateParts(`${monthISO}-01`);
  const year = parts?.year ?? 1970;
  const month = parts?.month ?? 1;
  const upcomingCNY = useMemo(() => nextChineseNewYear(selectedISO, 6), [selectedISO]);
  const days = useMemo(() => {
    return Array.from({ length: daysInMonth(year, month) }, (_, index) => {
      const iso = `${monthISO}-${pad(index + 1)}`;
      try {
        const profile = computeChineseProfile(iso);
        const pieces = profile.lunarDate.split(' ').filter(Boolean);
        return { iso, day: index + 1, lunar: pieces.slice(-2).join(' '), festivals: profile.festivals, ganZhi: profile.ganZhiYear };
      } catch {
        return { iso, day: index + 1, lunar: '—', festivals: [] as string[], ganZhi: '—' };
      }
    });
  }, [monthISO, month, year]);
  const leading = weekdayIndex(`${monthISO}-01`);

  return (
    <Card>
      <CardHeader
        title="Tampilan kalender Tiongkok"
        subtitle="Tanggal lunar dan festival dihitung dari konversi Masehi memakai lunar-javascript."
        icon={<Moon className="h-5 w-5" />}
      />
      <div className="mb-5 grid gap-3 rounded-xl border border-white/8 bg-navy-950/40 p-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Tahun Baru Imlek berikutnya</p>
          <ul className="space-y-1.5">
            {upcomingCNY.map((iso) => (
              <li key={iso} className="flex items-center justify-between gap-2 text-xs text-slate-300">
                <span>{formatDateId(iso)}</span>
                <button type="button" onClick={() => onSelect(iso)} className="text-gold-300 underline underline-offset-4">Lihat</button>
              </li>
            ))}
          </ul>
        </div>
        <div className="text-xs leading-relaxed text-slate-400">
          <p className="mb-2 font-semibold uppercase tracking-wider text-slate-400">Batas tahun shio</p>
          <p>Shio mengikuti tahun Imlek, bukan 1 Januari. Sebelum Imlek, tahun shio masih menggunakan tahun lunar sebelumnya.</p>
        </div>
      </div>
      <MonthNav monthISO={monthISO} label={`${monthLabel(month)} ${year}`} onChange={onMonthChange} />
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:gap-2 sm:text-xs">
        {WEEKDAY_SHORT.map((day) => <span key={day} className="py-1">{day}</span>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-2">
        {Array.from({ length: leading }, (_, index) => <div key={`blank-${index}`} aria-hidden="true" />)}
        {days.map((item) => (
          <button
            key={item.iso}
            type="button"
            onClick={() => onSelect(item.iso)}
            title={`${formatDateId(item.iso)} — Imlek ${item.lunar} — ${item.ganZhi}${item.festivals.length ? ` — ${item.festivals.join(', ')}` : ''}`}
            className={cn(
              'flex min-h-[58px] flex-col items-center gap-1 rounded-lg border p-1 transition sm:min-h-[76px] sm:p-2',
              item.iso === selectedISO ? 'border-gold/60 bg-gold/15' : 'border-white/8 bg-navy-950/40 hover:border-gold/30',
            )}
          >
            <span className="text-xs font-semibold text-slate-300 sm:text-sm">{item.day}</span>
            <span className="text-[9px] leading-tight text-cosmic-400 sm:text-[10px]">{item.lunar}</span>
            {item.festivals.length > 0 && <span className="hidden text-[9px] text-amber-300 sm:block">Festival</span>}
          </button>
        ))}
      </div>
      <p className="mt-4 text-[11px] leading-relaxed text-slate-500">Label lunar memakai penanggalan Imlek; makna shio dan festival adalah pembacaan tradisional, bukan penentu nasib.</p>
    </Card>
  );
}

function ConverterForm({ onShow }: { onShow: (iso: string) => void }) {
  const [year, setYear] = useState('1950');
  const [wulanIndex, setWulanIndex] = useState('2');
  const [dina, setDina] = useState('1');
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleConvert() {
    try {
      const iso = javaneseToGregorian({ ajYear: Number(year), wulanIndex: Number(wulanIndex), dina: Number(dina) });
      setResult(iso);
      setError(iso > JAVANESE_DEFINED_LIMIT_ISO ? `${iso} berada setelah batas kurup terdefinisi dan bersifat spekulatif.` : null);
    } catch (caught) {
      setResult(null);
      setError(errorMessage(caught));
    }
  }

  return (
    <Card>
      <CardHeader
        title="Konversi Jawa ke Masehi"
        subtitle="Masukkan tahun AJ, wulan, dan dina untuk memperoleh tanggal Gregorian."
        icon={<RefreshCw className="h-5 w-5" />}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Tahun AJ">
          <Input type="number" min={1555} max={2286} value={year} onChange={(event) => setYear(event.target.value)} />
        </Field>
        <Field label="Wulan">
          <Select value={wulanIndex} onChange={(event) => setWulanIndex(event.target.value)}>
            {WULAN_NAMES.map((name, index) => <option key={name} value={index}>{index + 1}. {name}</option>)}
          </Select>
        </Field>
        <Field label="Dina (1–30)">
          <Input type="number" min={1} max={30} value={dina} onChange={(event) => setDina(event.target.value)} />
        </Field>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="button" onClick={handleConvert}>Konversi tanggal</Button>
        {result && (
          <Button type="button" variant="outline" onClick={() => onShow(result)}>
            Lihat di panel detail <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
      {result && <p className="mt-4 rounded-xl border border-gold/20 bg-gold/5 p-3 text-sm text-gold-200">Hasil: {formatDateId(result)} ({result})</p>}
      {error && <Warning>{error}</Warning>}
    </Card>
  );
}

export default function Calendar() {
  const today = useMemo(() => todayISO(), []);
  const [iso, setIso] = useState(today);
  const [monthISO, setMonthISO] = useState(today.slice(0, 7));
  const [view, setView] = useState<ViewKey>('masehi');
  const [ajYearOverride, setAjYearOverride] = useState<number | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const cosmic = useMemo(() => {
    try {
      return { data: getCosmicDay(iso), error: null };
    } catch (caught) {
      return { data: null, error: errorMessage(caught) };
    }
  }, [iso]);

  const targetWuku = useMemo(() => {
    const raw = searchParams.get('wuku');
    if (!raw) return null;
    return wukuList.find((wuku) => String(wuku.id) === raw || wuku.name.toLowerCase() === raw.toLowerCase()) ?? null;
  }, [searchParams]);

  const ajYear = ajYearOverride ?? cosmic.data?.javanese.ajYear ?? 1555;

  function selectDate(nextISO: string) {
    setIso(nextISO);
    setMonthISO(nextISO.slice(0, 7));
    if (cosmic.data && nextISO.slice(0, 4) !== cosmic.data.iso.slice(0, 4)) setAjYearOverride(computeSafeYear(nextISO));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function computeSafeYear(nextISO: string): number | null {
    try {
      return computeJavaneseDate(nextISO).ajYear;
    } catch {
      return null;
    }
  }

  function handleExport() {
    if (!cosmic.data) return;
    const { javanese: j, chinese: c, western: w, notes } = cosmic.data;
    buildPdfReport(`kalender-${iso}.pdf`, `Kalender ${formatDateId(iso)}`, [
      {
        heading: 'Ringkasan tanggal',
        paragraphs: [
          `Hari ${cosmic.data.gregorianWeekday}, ${formatDateId(iso)}.`,
          `Weton ${j.weton} dengan total neptu ${j.totalNeptu} (hari ${j.neptuHari} dan pasaran ${j.neptuPasaranValue}).`,
          `${j.dina} ${j.wulan} ${j.ajYear} AJ, taun ${j.taun}, windu ${j.windu}, lambang ${j.lambang}, kurup ${j.kurup}.`,
        ],
        bullets: j.nobleDay ? [`Hari istimewa tradisional: ${j.nobleDay}.`] : [],
      },
      {
        heading: 'Siklus dan wuku',
        paragraphs: [
          `Wuku ${j.wuku} (hari ke-${j.pawukonDay} dari siklus 210 hari).`,
          `Pancawara ${j.pancawara}, saptawara ${j.saptawara}, sadwara ${j.sadwara}, hastawara ${j.hastawara}, dasawara ${j.dasawara}, sangawara ${j.sangawara}.`,
        ],
      },
      {
        heading: 'Kalender Tiongkok',
        paragraphs: [
          `Tanggal Imlek ${c.lunarDate}, ${c.ganZhiYear}, shio ${c.animalName}, elemen ${c.elementName}.`,
          `Tahun Baru Imlek pada ${formatDateId(c.chineseNewYearISO)}.`,
          c.festivals.length ? `Festival pada hari ini: ${c.festivals.join(', ')}.` : 'Tidak ada festival yang tercatat pada hari ini.',
        ],
        bullets: c.beforeChineseNewYear ? ['Tanggal ini terjadi sebelum Imlek; shio masih memakai tahun lunar sebelumnya.'] : [],
      },
      {
        heading: 'Zodiak Barat dan catatan',
        paragraphs: [
          `${w.name} — elemen ${ELEMENT_ID[w.element] ?? w.element}, modalitas ${w.modality}. ${w.note}`,
          ...notes,
          'Seluruh interpretasi adalah tradisi dan hiburan, bukan fakta ilmiah atau penentu nasib.',
        ],
      },
    ]);
  }

  return (
    <>
      <PageHeader
        eyebrow="Kalender"
        title="Kalender Tiga Tradisi"
        description="Lihat satu tanggal Masehi melalui lensa penanggalan Jawa, Imlek, dan konvensi zodiak Barat. Semua perhitungan dijalankan lokal dan dapat diaudit."
        action={
          <Button type="button" onClick={handleExport} disabled={!cosmic.data}>
            <Download className="h-4 w-4" /> Ekspor PDF
          </Button>
        }
      />

      <Card className="mb-6">
        <CardHeader
          title="Pilih tanggal"
          subtitle="Tanggal sebelum 8 Juli 1633 tidak didukung oleh tabel kalender Sultan Agungan."
          icon={<CalendarDays className="h-5 w-5" />}
        />
        <div className="grid gap-4 sm:grid-cols-[minmax(0,260px)_1fr] sm:items-end">
          <Field label="Tanggal Masehi" hint="Nilai awal adalah tanggal hari ini.">
            <Input type="date" value={iso} min={JAVANESE_EPOCH_ISO} onChange={(event) => {
              setIso(event.target.value);
              if (event.target.value) setMonthISO(event.target.value.slice(0, 7));
            }} />
          </Field>
          <div className="flex flex-wrap gap-2 sm:pb-1">
            <Button variant="ghost" type="button" onClick={() => selectDate(today)}><Sun className="h-4 w-4" /> Hari ini</Button>
            {targetWuku && (
              <Button variant="outline" type="button" onClick={() => setSearchParams({})}>
                Hapus filter Wuku {targetWuku.name}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {cosmic.error ? (
        <Card className="mb-6">
          <Warning>{cosmic.error} Pilih tanggal lain di atas atau gunakan tombol Hari ini.</Warning>
        </Card>
      ) : cosmic.data && (
        <>
          {(cosmic.data.javanese.speculative || cosmic.data.javanese.kurupSpeculative) && (
            <div className="mb-6">
              <Warning>
                {cosmic.data.javanese.speculative
                  ? `Tanggal ini berada setelah ${formatDateId(JAVANESE_DEFINED_LIMIT_ISO)} (JAVANESE_DEFINED_LIMIT_ISO), batas definisi resmi kalender Jawa. Hasil konversi bersifat spekulatif.`
                  : 'Kurup setelah tahun 1986 merupakan ekstrapolasi dari tabel yang tersedia; tanggal masih berada sebelum batas resmi, tetapi perlu dibaca dengan hati-hati.'}
              </Warning>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Ringkasan tanggal terpilih"
                subtitle={`${cosmic.data.gregorianWeekday}, ${formatDateId(iso)}`}
                icon={<CalendarDays className="h-5 w-5" />}
              />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <InfoRow label="Weton" value={cosmic.data.javanese.weton} />
                <InfoRow label="Neptu" value={`${cosmic.data.javanese.totalNeptu} (${cosmic.data.javanese.neptuHari} + ${cosmic.data.javanese.neptuPasaranValue})`} />
                <InfoRow label="Wuku" value={cosmic.data.javanese.wuku} />
                <InfoRow label="Dina / Wulan" value={`${cosmic.data.javanese.dina} ${cosmic.data.javanese.wulan}`} />
                <InfoRow label="Tahun Jawa" value={`${cosmic.data.javanese.ajYear} AJ — ${cosmic.data.javanese.taun}`} />
                <InfoRow label="Windu / Lambang" value={`${cosmic.data.javanese.windu} / ${cosmic.data.javanese.lambang}`} />
                <InfoRow label="Kurup" value={cosmic.data.javanese.kurup} />
                <InfoRow label="Hari istimewa" value={cosmic.data.javanese.nobleDay ?? 'Tidak tercatat'} />
                <InfoRow label="Status tabel" value={cosmic.data.javanese.speculative ? 'Spekulatif' : 'Terdefinisi'} />
              </div>
              {cosmic.data.javanese.kurupSpeculative && (
                <div className="mt-3"><Warning>Kurup yang dipakai adalah ekstrapolasi; panjang wulan di luar kurup keempat tidak didefinisikan secara resmi.</Warning></div>
              )}
            </Card>

            <Card>
              <CardHeader
                title="Siklus kalender Jawa"
                subtitle="Siklus harian yang berjalan berdampingan pada penanggalan Jawa-Bali."
                icon={<Compass className="h-5 w-5" />}
              />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <InfoRow label="Pancawara" value={cosmic.data.javanese.pancawara} />
                <InfoRow label="Saptawara" value={cosmic.data.javanese.saptawara} />
                <InfoRow label="Sadwara" value={cosmic.data.javanese.sadwara} />
                <InfoRow label="Astawara" value={cosmic.data.javanese.hastawara} />
                <InfoRow label="Dasawara" value={cosmic.data.javanese.dasawara} />
                <InfoRow label="Sangawara" value={cosmic.data.javanese.sangawara} />
              </div>
              <div className="mt-4 rounded-xl border border-cosmic-400/20 bg-cosmic-500/5 p-3 text-xs leading-relaxed text-slate-300">
                <p className="font-semibold text-cosmic-400">Wuku {cosmic.data.javanese.wuku} — hari ke-{cosmic.data.javanese.pawukonDay} dari 210 hari</p>
                <p className="mt-1">{wukuList.find((wuku) => wuku.name === cosmic.data.javanese.wuku)?.meaning ?? 'Makna wuku merupakan ringkasan tafsir tradisional.'}</p>
              </div>
              <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Makna wuku dan hari istimewa adalah kepercayaan lokal, bukan hasil pengukuran ilmiah.
              </p>
            </Card>

            <Card>
              <CardHeader
                title="Penanggalan Tiongkok"
                subtitle="Data konversi lunar, shio, dan festival pada tanggal terpilih."
                icon={<Moon className="h-5 w-5" />}
              />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <InfoRow label="Tanggal Imlek" value={cosmic.data.chinese.lunarDate} />
                <InfoRow label="Gan-zhi tahun" value={cosmic.data.chinese.ganZhiYear} />
                <InfoRow label="Shio" value={cosmic.data.chinese.animalName} />
                <InfoRow label="Elemen" value={cosmic.data.chinese.elementName} />
                <InfoRow label="Imlek tahun ini" value={formatDateId(cosmic.data.chinese.chineseNewYearISO)} />
                <InfoRow label="Festival" value={cosmic.data.festivals.length ? cosmic.data.festivals.join(', ') : 'Tidak ada'} />
              </div>
              {cosmic.data.chinese.beforeChineseNewYear && (
                <div className="mt-4"><Warning>Tanggal ini terjadi sebelum Tahun Baru Imlek, sehingga shio dan gan-zhi tahunya masih menggunakan tahun lunar sebelumnya.</Warning></div>
              )}
            </Card>

            <Card>
              <CardHeader
                title="Zodiak Barat"
                subtitle="Konvensi tanggal tropikal yang dipakai aplikasi untuk tampilan ringkas."
                icon={<Sun className="h-5 w-5" />}
              />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <InfoRow label="Tanda" value={cosmic.data.western.name} />
                <InfoRow label="Elemen" value={ELEMENT_ID[cosmic.data.western.element] ?? cosmic.data.western.element} />
                <InfoRow label="Modalitas" value={cosmic.data.western.modality} />
                <InfoRow label="Metode" value={cosmic.data.western.method === 'solar-longitude' ? 'Longitude Matahari' : 'Konvensi tanggal'} />
              </div>
              <p className="mt-4 text-xs leading-relaxed text-slate-400">{cosmic.data.western.note}</p>
              {cosmic.data.notes.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {cosmic.data.notes.map((note) => (
                    <li key={note} className="flex gap-2 text-[11px] leading-relaxed text-amber-100/80">
                      <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" /> {note}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-4 text-[11px] text-slate-500">Sifat yang melekat pada zodiak Barat adalah tafsir tradisional, bukan hasil pengukuran astronomi.</p>
            </Card>
          </div>
        </>
      )}

      <div className="mt-8">
        <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Tampilan kalender">
          {([
            { key: 'masehi' as const, label: 'Masehi', icon: <CalendarDays className="h-4 w-4" /> },
            { key: 'jawa' as const, label: 'Jawa', icon: <Moon className="h-4 w-4" /> },
            { key: 'imlek' as const, label: 'Imlek', icon: <WandSparkles className="h-4 w-4" /> },
          ]).map((tab) => (
            <Button key={tab.key} type="button" variant={view === tab.key ? 'primary' : 'ghost'} onClick={() => setView(tab.key)} role="tab" aria-selected={view === tab.key}>
              {tab.icon} {tab.label}
            </Button>
          ))}
        </div>
        {view === 'masehi' && (
          <GregorianView
            monthISO={monthISO}
            selectedISO={iso}
            onMonthChange={setMonthISO}
            onSelect={selectDate}
            targetWuku={targetWuku}
          />
        )}
        {view === 'jawa' && (
          <JavaneseView ajYear={ajYear} selectedISO={iso} onAjYearChange={setAjYearOverride} onSelect={selectDate} />
        )}
        {view === 'imlek' && (
          <ChineseView monthISO={monthISO} selectedISO={iso} onMonthChange={setMonthISO} onSelect={selectDate} />
        )}
      </div>

      <div className="mt-6"><ConverterForm onShow={selectDate} /></div>

      <Disclaimer className="mt-6" />
    </>
  );
}
