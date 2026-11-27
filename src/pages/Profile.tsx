import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, ArrowRight, Check, Download, FileText, Heart, History,
  ShieldCheck, Sparkles, Trash2, UserRound, UsersRound, X,
} from 'lucide-react';
import {
  Badge, Button, Card, CardHeader, Disclaimer, EmptyState, Field, Input,
  PageHeader, StatCard,
} from '@/components/ui/primitives';
import { CULTURAL_DISCLAIMER, compareCombinedProfiles } from '@/lib/compatibility/engine';
import { buildCombinedProfile } from '@/lib/profile/combined';
import { wetonProfiles } from '@/lib/data/weton';
import { isValidISODate } from '@/lib/utils/date';
import { buildPdfReport, exportElementAsPng } from '@/lib/utils/pdf';
import type { ReportSection } from '@/lib/utils/pdf';
import type { CalculationHistoryItem, CombinedProfile, CompatibilityResult } from '@/types';

const PROFILE_KEY = 'astra-profile-v1';
const LAST_PROFILE_KEY = 'astra-last-profile';
const FAVORITES_KEY = 'astra-favorites';
const MAX_HISTORY = 20;

interface ProfileInput {
  name: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
}

interface StoredProfile {
  input: ProfileInput;
  result: CombinedProfile | null;
  history: CalculationHistoryItem[];
  updatedAt: string;
}

interface ComparisonState {
  result: CompatibilityResult;
  readings: CompatibilityResult[];
}

function blankInput(): ProfileInput {
  return { name: '', birthDate: '', birthTime: '', birthPlace: '' };
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function readLastProfile(): ProfileInput {
  try {
    const raw = localStorage.getItem(LAST_PROFILE_KEY);
    if (!raw) return blankInput();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return blankInput();
    const record = parsed as Record<string, unknown>;
    return {
      name: asString(record.name),
      birthDate: asString(record.birthDate),
      birthTime: asString(record.birthTime),
      birthPlace: asString(record.birthPlace),
    };
  } catch {
    return blankInput();
  }
}

function readStoredProfile(): StoredProfile {
  const fallback: StoredProfile = { input: blankInput(), result: null, history: [], updatedAt: '' };
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const record = parsed as Record<string, unknown>;
    const source = record.input && typeof record.input === 'object'
      ? record.input as Record<string, unknown>
      : {};
    const input: ProfileInput = {
      name: asString(source.name),
      birthDate: asString(source.birthDate),
      birthTime: asString(source.birthTime),
      birthPlace: asString(source.birthPlace),
    };
    const history = Array.isArray(record.history)
      ? record.history.filter((item): item is CalculationHistoryItem => Boolean(item && typeof item === 'object' && typeof (item as CalculationHistoryItem).id === 'string'))
      : [];
    const result = record.result && typeof record.result === 'object'
      ? record.result as CombinedProfile
      : null;
    return { input, result, history, updatedAt: asString(record.updatedAt) };
  } catch {
    return fallback;
  }
}

function initialInput(stored: StoredProfile): ProfileInput {
  if (stored.input.birthDate || stored.input.name) return stored.input;
  const last = readLastProfile();
  return last.birthDate || last.name ? last : blankInput();
}

function readFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function historyItem(type: CalculationHistoryItem['type'], label: string, value: string): CalculationHistoryItem {
  return {
    id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    label,
    value,
    createdAt: new Date().toISOString(),
  };
}

function saveProfile(input: ProfileInput, result: CombinedProfile | null, history: CalculationHistoryItem[]): boolean {
  try {
    const payload: StoredProfile = { input, result, history, updatedAt: new Date().toISOString() };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

function fileSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'profil';
}

function scoreTone(score: number): 'good' | 'neutral' | 'caution' {
  return score >= 70 ? 'good' : score >= 50 ? 'neutral' : 'caution';
}

export default function Profile() {
  const [stored] = useState(readStoredProfile);
  const [input, setInput] = useState<ProfileInput>(() => initialInput(stored));
  const [result, setResult] = useState<CombinedProfile | null>(stored.result);
  const [history, setHistory] = useState<CalculationHistoryItem[]>(stored.history);
  const [compareInput, setCompareInput] = useState<ProfileInput>(blankInput);
  const [comparison, setComparison] = useState<ComparisonState | null>(null);
  const [favorites, setFavorites] = useState<string[]>(readFavorites);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const shareRef = useRef<HTMLDivElement>(null);

  function updateInput(field: keyof ProfileInput, value: string): void {
    setInput((current) => ({ ...current, [field]: value }));
  }

  function updateCompareInput(field: keyof ProfileInput, value: string): void {
    setCompareInput((current) => ({ ...current, [field]: value }));
  }

  function handleBuild(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!isValidISODate(input.birthDate)) {
      setResult(null);
      setError('Tanggal lahir harus berupa tanggal ISO yang valid (YYYY-MM-DD).');
      return;
    }
    try {
      const built = buildCombinedProfile({
        name: input.name.trim(),
        birthDate: input.birthDate,
        birthTime: input.birthTime || undefined,
      });
      const nextHistory = [
        historyItem('combined', `${built.name} · ${built.weton.label}`, `${built.weton.label} | ${built.western.name} | ${built.chinese.name}`),
        ...history,
      ].slice(0, MAX_HISTORY);
      setResult(built);
      setHistory(nextHistory);
      setNotice(saveProfile(input, built, nextHistory)
        ? 'Profil utama dibuat dan disimpan hanya di perangkat ini.'
        : 'Profil dibuat, tetapi penyimpanan lokal gagal.');
    } catch (cause) {
      setResult(null);
      setError(cause instanceof Error ? cause.message : 'Profil tidak dapat dibuat dari tanggal tersebut.');
    }
  }

  function handleCompare(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!result) {
      setError('Buat profil utama terlebih dahulu sebelum membandingkan.');
      return;
    }
    if (!isValidISODate(compareInput.birthDate)) {
      setError('Tanggal lahir profil kedua harus berupa tanggal ISO yang valid (YYYY-MM-DD).');
      return;
    }
    try {
      const second = buildCombinedProfile({
        name: compareInput.name.trim() || 'Profil kedua',
        birthDate: compareInput.birthDate,
        birthTime: compareInput.birthTime || undefined,
      });
      const output = compareCombinedProfiles(result, second);
      setComparison(output);
      const nextHistory = [
        historyItem('compatibility', `${result.name} vs ${second.name}`, `${output.result.label} · indeks ${output.result.score}`),
        ...history,
      ].slice(0, MAX_HISTORY);
      setHistory(nextHistory);
      setNotice(saveProfile(input, result, nextHistory)
        ? 'Hasil perbandingan ditambahkan ke riwayat lokal.'
        : 'Perbandingan berhasil, tetapi riwayat lokal gagal disimpan.');
    } catch (cause) {
      setComparison(null);
      setError(cause instanceof Error ? cause.message : 'Perbandingan tidak dapat dihitung.');
    }
  }

  function removeFavorite(id: string): void {
    const next = favorites.filter((item) => item !== id);
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      setFavorites(next);
      setNotice('Favorit dihapus dari perangkat ini.');
    } catch {
      setError('Favorit gagal dihapus. Periksa izin penyimpanan browser.');
    }
  }

  function handleClear(): void {
    const confirmed = window.confirm(
      'Hapus semua data lokal ASTRA NUSANTARA (profil utama, riwayat, dan favorit) dari perangkat ini? Tindakan ini tidak dapat dibatalkan.',
    );
    if (!confirmed) return;
    try {
      localStorage.removeItem(PROFILE_KEY);
      localStorage.removeItem(LAST_PROFILE_KEY);
      localStorage.removeItem(FAVORITES_KEY);
      setInput(blankInput());
      setResult(null);
      setHistory([]);
      setCompareInput(blankInput());
      setComparison(null);
      setFavorites([]);
      setError('');
      setNotice('Semua data lokal telah dihapus.');
    } catch {
      setError('Data lokal gagal dihapus. Periksa izin penyimpanan browser.');
    }
  }

  async function handleShare(): Promise<void> {
    if (!shareRef.current || !result) return;
    try {
      await exportElementAsPng(shareRef.current, `astra-kartu-${fileSlug(result.name)}.png`);
      setNotice('Kartu bagikan diunduh sebagai PNG.');
    } catch {
      setError('Kartu gagal diubah menjadi gambar. Coba lagi dengan browser yang mendukung ekspor kanvas.');
    }
  }

  function handlePdf(): void {
    if (!result) return;
    const sections: ReportSection[] = [
      {
        heading: 'Data input',
        paragraphs: [
          `Nama: ${result.name}`,
          `Tanggal lahir: ${result.birthDate}`,
          `Jam lahir: ${input.birthTime || 'tidak diisi'}`,
          `Tempat lahir: ${input.birthPlace || 'tidak diisi'}`,
          'Tempat lahir disimpan sebagai catatan lokal dan belum dipakai dalam perhitungan pada laporan ini.',
        ],
      },
      {
        heading: 'Weton Jawa',
        paragraphs: [result.weton.summary],
        bullets: [`${result.weton.label} · neptu ${result.weton.neptu}`, `Kurup: ${result.weton.element}`, ...result.weton.traits],
      },
      {
        heading: 'Zodiak Barat',
        paragraphs: [result.western.summary],
        bullets: [`${result.western.name} · ${result.western.element} / ${result.western.modality}`, ...result.western.traits],
      },
      {
        heading: 'Shio Tiongkok',
        paragraphs: [result.chinese.summary],
        bullets: [`${result.chinese.name} · ${result.chinese.ganZhi} · ${result.chinese.element}`, `Tanggal Imlek: ${result.chinese.lunarDate}`, ...result.chinese.traits],
      },
      {
        heading: 'Persamaan dan perbedaan',
        paragraphs: [result.summary],
        bullets: [
          ...result.sharedTraits.map((trait) => `Sifat bersama: ${trait}`),
          ...result.differences.map((difference) => `${difference.system}: ${difference.note}`),
        ],
      },
    ];
    if (comparison) {
      sections.push({
        heading: 'Perbandingan dengan profil kedua',
        paragraphs: [
          `${comparison.result.label} — indeks kualitatif ${comparison.result.score}.`,
          comparison.result.explanation,
          'Indeks ini hanyalah ringkasan kategori, bukan skor ilmiah atau penentu keberhasilan hubungan.',
        ],
        bullets: comparison.readings.map((reading) => `${reading.system} (${reading.method}): ${reading.label} — ${reading.explanation}`),
      });
    }
    sections.push({
      heading: 'Keterangan',
      paragraphs: [CULTURAL_DISCLAIMER, 'Laporan ini dibuat lokal di perangkat pengguna tanpa mengirim data ke server.'],
    });
    buildPdfReport(`astra-profil-${fileSlug(result.name)}.pdf`, `Profil refleksi budaya — ${result.name}`, sections);
  }

  const favoriteEntries = favorites.map((id) => ({ id, profile: wetonProfiles.find((item) => item.id === id) }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ruang pribadi · lokal"
        title="Profil Saya"
        description="Susun profil berdasarkan tiga sistem tradisi, simpan di perangkat ini, lalu bandingkan dengan profil kedua. Semua data bersifat lokal dan dapat dihapus kapan saja."
        action={<Badge tone="good"><ShieldCheck className="mr-1 h-3.5 w-3.5" /> Local-only</Badge>}
      />

      <Card>
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/25 bg-gold/10 text-gold-300"><ShieldCheck className="h-5 w-5" /></span>
          <div>
            <h2 className="font-display text-lg text-gold-200">Privasi data</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              Profil, riwayat, dan favorit hanya disimpan di browser pada perangkat ini melalui <code className="rounded bg-navy-950/70 px-1.5 py-0.5 text-xs text-gold-300">localStorage</code>.
              Tidak ada akun, telemetri, atau pengiriman ke server. Jika Anda menghapus data browser, data ini ikut terhapus.
              {!stored.updatedAt && stored.input.birthDate ? ' Nilai awal diisi dari profil terakhir yang disimpan kalkulator weton.' : ''}
            </p>
          </div>
        </div>
      </Card>

      {error && <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}</p>}
      {notice && <p role="status" className="flex items-start gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200"><Check className="mt-0.5 h-4 w-4 shrink-0" /> {notice}</p>}

      <Card>
        <CardHeader
          title="Buat profil utama"
          subtitle="Nama, jam lahir, dan tempat lahir opsional. Tanggal lahir menggunakan format YYYY-MM-DD."
          icon={<UserRound className="h-5 w-5" />}
        />
        <form onSubmit={handleBuild} className="grid gap-4 md:grid-cols-2" noValidate>
          <Field label="Nama (opsional)">
            <Input value={input.name} onChange={(event) => updateInput('name', event.target.value)} placeholder="Nama atau sebutan" />
          </Field>
          <Field label="Tanggal lahir" hint="Contoh: 1990-01-01">
            <Input type="date" value={input.birthDate} onChange={(event) => updateInput('birthDate', event.target.value)} required />
          </Field>
          <Field label="Jam lahir (opsional)">
            <Input type="time" value={input.birthTime} onChange={(event) => updateInput('birthTime', event.target.value)} />
          </Field>
          <Field label="Tempat lahir (opsional)" hint="Disimpan sebagai catatan lokal; belum memengaruhi perhitungan di halaman ini.">
            <Input value={input.birthPlace} onChange={(event) => updateInput('birthPlace', event.target.value)} placeholder="Kota, provinsi, negara" />
          </Field>
          <div className="md:col-span-2">
            <Button type="submit"><UserRound className="h-4 w-4" /> Buat profil</Button>
          </div>
        </form>
      </Card>

      {result ? (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Weton Jawa" value={result.weton.label} caption={`Neptu ${result.weton.neptu} · ${result.weton.element}`} />
            <StatCard label="Zodiak Barat" value={result.western.name} caption={`${result.western.element} · ${result.western.modality}`} />
            <StatCard label="Shio Tiongkok" value={result.chinese.name} caption={`${result.chinese.ganZhi} · ${result.chinese.element}`} />
          </div>

          <Card>
            <CardHeader
              title={`Ringkasan tiga sistem — ${result.name}`}
              subtitle="Setiap sistem memakai aturan berbeda; hasilnya dirangkum sebagai refleksi budaya."
              icon={<Sparkles className="h-5 w-5" />}
            />
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="rounded-xl border border-gold/20 bg-navy-950/40 p-4">
                <div className="flex flex-wrap gap-2"><Badge tone="gold">Weton</Badge><Badge tone="neutral">Neptu {result.weton.neptu}</Badge></div>
                <h3 className="mt-3 font-display text-lg text-gold-200">{result.weton.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{result.weton.summary}</p>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Sifat menurut data lokal</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {result.weton.traits.map((trait) => <li key={trait}><Badge tone="neutral">{trait}</Badge></li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-cosmic-400/20 bg-navy-950/40 p-4">
                <div className="flex flex-wrap gap-2"><Badge tone="neutral">{result.western.element}</Badge><Badge tone="neutral">{result.western.modality}</Badge></div>
                <h3 className="mt-3 font-display text-lg text-gold-200">{result.western.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{result.western.summary}</p>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Sifat menurut tradisi astrologi</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {result.western.traits.map((trait) => <li key={trait}><Badge tone="neutral">{trait}</Badge></li>)}
                </ul>
              </div>
              <div className="rounded-xl border border-emerald-400/20 bg-navy-950/40 p-4">
                <div className="flex flex-wrap gap-2"><Badge tone="good">{result.chinese.ganZhi}</Badge><Badge tone="neutral">{result.chinese.element}</Badge></div>
                <h3 className="mt-3 font-display text-lg text-gold-200">{result.chinese.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{result.chinese.summary}</p>
                <p className="mt-3 text-xs text-slate-500">Tanggal Imlek: {result.chinese.lunarDate}</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {result.chinese.traits.map((trait) => <li key={trait}><Badge tone="neutral">{trait}</Badge></li>)}
                </ul>
              </div>
            </div>
            <div className="mt-5 grid gap-4 border-t border-white/10 pt-5 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-gold-200">Sifat yang saling berdekatan</h3>
                <ul className="mt-2 space-y-1.5">
                  {result.sharedTraits.map((trait) => <li key={trait} className="text-sm leading-relaxed text-slate-300">• {trait}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gold-200">Perbedaan metode</h3>
                <ul className="mt-2 space-y-1.5">
                  {result.differences.map((difference) => (
                    <li key={difference.system} className="text-sm leading-relaxed text-slate-300"><span className="font-semibold text-slate-200">{difference.system}:</span> {difference.note}</li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="mt-5 rounded-xl border border-white/10 bg-navy-950/40 p-4 text-sm leading-relaxed text-slate-300">{result.summary}</p>
            <Disclaimer className="mt-4" />
          </Card>
        </div>
      ) : (
        <EmptyState title="Belum ada profil utama" description="Isi tanggal lahir dan tekan Buat profil untuk melihat ringkasan weton, zodiak Barat, dan shio." />
      )}

      <Card>
        <CardHeader
          title="Bandingkan dengan profil kedua"
          subtitle="Masukkan data orang kedua untuk melihat pembacaan tiga sistem sekaligus."
          icon={<UsersRound className="h-5 w-5" />}
        />
        <form onSubmit={handleCompare} className="grid gap-4 md:grid-cols-2" noValidate>
          <Field label="Nama profil kedua (opsional)">
            <Input value={compareInput.name} onChange={(event) => updateCompareInput('name', event.target.value)} placeholder="Nama atau sebutan" />
          </Field>
          <Field label="Tanggal lahir profil kedua" hint="Format YYYY-MM-DD">
            <Input type="date" value={compareInput.birthDate} onChange={(event) => updateCompareInput('birthDate', event.target.value)} required />
          </Field>
          <Field label="Jam lahir (opsional)">
            <Input type="time" value={compareInput.birthTime} onChange={(event) => updateCompareInput('birthTime', event.target.value)} />
          </Field>
          <Field label="Tempat lahir (opsional)">
            <Input value={compareInput.birthPlace} onChange={(event) => updateCompareInput('birthPlace', event.target.value)} placeholder="Kota, provinsi, negara" />
          </Field>
          <div className="flex flex-wrap items-end gap-2 md:col-span-2">
            <Button type="submit"><UsersRound className="h-4 w-4" /> Bandingkan</Button>
            <Button type="button" variant="ghost" onClick={() => setCompareInput({ ...input })}>
              Isi dari profil utama
            </Button>
          </div>
        </form>

        {comparison && (
          <div className="mt-6 space-y-4 border-t border-white/10 pt-5">
            <div className="rounded-2xl border border-gold/25 bg-gradient-to-r from-navy-800/70 to-navy-900/70 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={scoreTone(comparison.result.score)}>{comparison.result.label}</Badge>
                <Badge tone="gold">Indeks {comparison.result.score}</Badge>
              </div>
              <h3 className="mt-3 font-display text-xl text-gold-200">{comparison.result.profileA} & {comparison.result.profileB}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{comparison.result.explanation}</p>
              <p className="mt-3 text-xs leading-relaxed text-amber-200/80">
                Angka di atas adalah ringkasan kualitatif dari kategori tiap metode, bukan skor ilmiah, bukan ukuran crowdsourced, dan bukan penentu keberhasilan hubungan.
              </p>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {comparison.readings.map((reading, index) => (
                <div key={`${reading.system}-${index}`} className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">{reading.system}</Badge>
                    <Badge tone={scoreTone(reading.score)}>{reading.label}</Badge>
                  </div>
                  <p className="mt-2 text-[11px] uppercase tracking-wider text-slate-500">{reading.method} · indeks {reading.score}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{reading.explanation}</p>
                </div>
              ))}
            </div>
            <Disclaimer />
            <p className="px-1 text-xs leading-relaxed text-slate-500">{CULTURAL_DISCLAIMER}</p>
          </div>
        )}
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Kartu bagikan"
            subtitle="Bagian ini diubah menjadi PNG agar dapat dibagikan sebagai gambar."
            icon={<Download className="h-5 w-5" />}
          />
          <div
            ref={shareRef}
            className="relative overflow-hidden rounded-2xl border border-gold/40 p-6 text-slate-100 shadow-glow"
            style={{ background: 'linear-gradient(135deg, #081226 0%, #14264d 55%, #050914 100%)', minHeight: 250 }}
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-gold/10 blur-2xl" />
            <div className="relative">
              <div className="flex items-center gap-2">
                <img src="/icons/astra-mark.svg" alt="" className="h-9 w-9 rounded-lg border border-gold/30 bg-navy-950/60 p-1" />
                <p className="font-display text-lg text-gold-200">ASTRA NUSANTARA</p>
              </div>
              <p className="mt-6 text-[10px] uppercase tracking-[0.3em] text-gold-400">Kartu refleksi budaya</p>
              <h3 className="mt-2 font-display text-3xl text-gold-100">{result?.name ?? 'Profil belum dibuat'}</h3>
              <p className="mt-1 text-xs text-slate-400">{result ? `Lahir ${result.birthDate}` : 'Isi profil utama untuk mengisi kartu ini.'}</p>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-gold/20 bg-navy-950/50 p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">Weton</p>
                  <p className="mt-1 text-sm font-semibold text-gold-200">{result?.weton.label ?? '—'}</p>
                </div>
                <div className="rounded-xl border border-gold/20 bg-navy-950/50 p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">Zodiak</p>
                  <p className="mt-1 text-sm font-semibold text-gold-200">{result?.western.name ?? '—'}</p>
                </div>
                <div className="rounded-xl border border-gold/20 bg-navy-950/50 p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500">Shio</p>
                  <p className="mt-1 text-sm font-semibold text-gold-200">{result?.chinese.name ?? '—'}</p>
                </div>
              </div>
              <p className="mt-5 text-[11px] leading-relaxed text-slate-400">
                Tradisi & kepercayaan · bukan ramalan ilmiah
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => void handleShare()} disabled={!result}><Download className="h-4 w-4" /> Unduh kartu PNG</Button>
            <Button onClick={handlePdf} disabled={!result}><FileText className="h-4 w-4" /> Unduh laporan PDF</Button>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Favorit weton"
              subtitle="Daftar favorit dibaca dari penyimpanan lokal yang sama dengan halaman ensiklopedia."
              icon={<Heart className="h-5 w-5" />}
            />
            {favoriteEntries.length === 0 ? (
              <EmptyState title="Belum ada favorit" description="Simpan weton dari halaman detail ensiklopedia untuk melihatnya di sini." />
            ) : (
              <ul className="space-y-2">
                {favoriteEntries.map(({ id, profile }) => (
                  <li key={id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-navy-950/40 px-3 py-2.5">
                    <Heart className="h-4 w-4 shrink-0 fill-rose-400 text-rose-400" />
                    <div className="min-w-0 flex-1">
                      {profile ? (
                        <>
                          <Link to={`/weton/${profile.id}`} className="text-sm font-medium text-slate-200 hover:text-gold-200">{profile.title}</Link>
                          <p className="mt-0.5 text-xs text-slate-500">Neptu {profile.totalNeptu} · {profile.id}</p>
                        </>
                      ) : (
                        <>
                          <p className="text-sm text-slate-300">{id}</p>
                          <p className="mt-0.5 text-xs text-amber-300/80">Entri tidak dikenal dalam data lokal.</p>
                        </>
                      )}
                    </div>
                    <Button type="button" variant="ghost" aria-label={`Hapus favorit ${id}`} onClick={() => removeFavorite(id)} className="px-2.5">
                      <X className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/weton/encyclopedia" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200">
              Lihat ensiklopedia <ArrowRight className="h-4 w-4" />
            </Link>
          </Card>

          <Card>
            <CardHeader title="Riwayat aktivitas" subtitle={`Maksimal ${MAX_HISTORY} entri terakhir pada perangkat ini.`} icon={<History className="h-5 w-5" />} />
            {history.length === 0 ? (
              <EmptyState title="Riwayat kosong" description="Setiap profil atau perbandingan yang dibuat akan tercatat di sini." />
            ) : (
              <ol className="space-y-2">
                {history.map((item) => (
                  <li key={item.id} className="rounded-xl border border-white/10 bg-navy-950/40 px-3 py-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="gold">{item.type}</Badge>
                      <span className="text-sm font-medium text-slate-200">{item.label}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.value}</p>
                    <p className="mt-1 text-[11px] text-slate-500">{new Date(item.createdAt).toLocaleString('id-ID')}</p>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>
      </div>

      <Card className="border-rose-400/20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg text-gold-200">Hapus data lokal</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">
              Menghapus akan menghapus profil utama, riwayat, favorit, dan profil terakhir dari kalkulator weton pada perangkat ini.
            </p>
          </div>
          <Button variant="ghost" onClick={handleClear} className="shrink-0 text-rose-200 hover:border-rose-400/40"><Trash2 className="h-4 w-4" /> Hapus semua data</Button>
        </div>
      </Card>

      <Disclaimer />
      <p className="px-1 text-xs leading-relaxed text-slate-500">{CULTURAL_DISCLAIMER}</p>
    </div>
  );
}
