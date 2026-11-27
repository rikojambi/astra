import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Calculator, Download, ExternalLink, Heart, ShieldCheck } from 'lucide-react';
import { NeptuDiagram } from '@/components/charts/NeptuDiagram';
import type { NeptuDatum } from '@/components/charts/NeptuDiagram';
import { Badge, Button, Card, CardHeader, Disclaimer, EmptyState, PageHeader, StatCard } from '@/components/ui/primitives';
import { CULTURAL_DISCLAIMER } from '@/lib/compatibility/engine';
import { sourceRegistry } from '@/lib/data/sources';
import { wetonDays, wetonPasaran, wetonProfiles } from '@/lib/data/weton';
import { wetonInterpretations } from '@/lib/data/wetonInterpretations';
import { buildPdfReport } from '@/lib/utils/pdf';
import type { ReportSection } from '@/lib/utils/pdf';
import type { Verification, WetonProfile } from '@/types';

const FAVORITES_STORAGE_KEY = 'astra-favorites';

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

function verificationTone(verification?: Verification): 'good' | 'caution' | 'neutral' {
  if (verification === 'verified') return 'good';
  if (verification === 'needs-review' || verification === 'conflict') return 'caution';
  return 'neutral';
}

function readFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function CitedSource({ id }: { id: string }) {
  const source = sourceRegistry.find((item) => item.id === id);
  if (!source) {
    return <li className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400">{id} — metadata sumber belum tersedia.</li>;
  }
  return (
    <li className="rounded-lg border border-white/10 px-3 py-2 text-xs leading-relaxed text-slate-300">
      <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-gold-300 hover:text-gold-200">
        {source.name} <ExternalLink className="h-3 w-3" />
      </a>
      <span className="mt-1 block text-slate-500">{source.type} · {source.credibility} · {source.license}</span>
      <span className="mt-1 block text-slate-400">{source.verificationNote}</span>
    </li>
  );
}

export default function WetonDetail() {
  const { id } = useParams<{ id: string }>();
  const [favorites, setFavorites] = useState<string[]>(readFavorites);
  const [favoriteMessage, setFavoriteMessage] = useState('');

  const profile = wetonProfiles.find((item) => item.id === id);
  const related = profile
    ? wetonInterpretations.filter((interpretation) => interpretation.wetonId === profile.id)
    : [];
  const isFavorite = Boolean(profile && favorites.includes(profile.id));

  function toggleFavorite() {
    if (!profile) return;
    const next = isFavorite
      ? favorites.filter((item) => item !== profile.id)
      : [...favorites, profile.id];
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      setFavorites(next);
      setFavoriteMessage(isFavorite ? 'Weton dihapus dari favorit.' : 'Weton disimpan ke favorit.');
    } catch {
      setFavoriteMessage('Favorit tidak dapat disimpan pada perangkat ini.');
    }
  }

  function handlePdf() {
    if (!profile) return;
    const sections: ReportSection[] = [
      {
        heading: 'Ringkasan',
        paragraphs: [
          profile.summary,
          `Hari: ${wetonDays[profile.dayId]?.name ?? '-'}; pasaran: ${wetonPasaran[profile.pasaranId]?.name ?? '-'}.`,
          `Neptu hari ${wetonDays[profile.dayId]?.neptu ?? 0} + neptu pasaran ${wetonPasaran[profile.pasaranId]?.neptu ?? 0} = ${profile.totalNeptu}.`,
        ],
      },
      ...readingFields(profile).map((field): ReportSection => ({
        heading: field.title,
        paragraphs: [],
        bullets: field.items,
      })),
    ];
    if (related.length > 0) {
      sections.push({
        heading: 'Bacaan aliran',
        paragraphs: related.map((item) => `${item.school} (${item.domain}): ${item.text}`),
      });
    }
    sections.push({
      heading: 'Verifikasi dan sumber',
      paragraphs: [
        `Status verifikasi: ${profile.verification ?? 'tidak tercantum'}.`,
        `Dibuat: ${profile.createdAt ?? 'tidak tercantum'}; diperbarui: ${profile.updatedAt ?? 'tidak tercantum'}.`,
        `Sumber: ${(profile.sourceIds ?? []).join(', ') || 'tidak tercantum'}.`,
        CULTURAL_DISCLAIMER,
      ],
    });
    buildPdfReport(`weton-${profile.id}.pdf`, profile.title, sections);
  }

  if (!profile) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Ensiklopedia Weton" title="Weton tidak ditemukan" description="Tautan yang Anda buka tidak sesuai dengan profil weton yang tersedia." />
        <Card>
          <EmptyState
            title={`Profil "${id ?? ''}" tidak ditemukan`}
            description="Kode weton mungkin salah ketik atau belum tersedia dalam ensiklopedia lokal."
          />
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link to="/weton/encyclopedia" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-gold/30 px-4 py-2 text-sm text-gold-200 transition hover:bg-gold/10">
              <ArrowLeft className="h-4 w-4" /> Kembali ke ensiklopedia
            </Link>
            <Link to="/weton" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5">
              <Calculator className="h-4 w-4" /> Hitung weton
            </Link>
          </div>
        </Card>
        <Disclaimer />
      </div>
    );
  }

  const day = wetonDays[profile.dayId];
  const pasaran = wetonPasaran[profile.pasaranId];
  const chartData: NeptuDatum[] = [
    { label: 'Hari', value: day?.neptu ?? 0, color: '#e2ad47' },
    { label: 'Pasaran', value: pasaran?.neptu ?? 0, color: '#a78bfa' },
    { label: 'Total', value: profile.totalNeptu, color: '#38bdf8' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ensiklopedia Weton"
        title={profile.title}
        description={profile.summary}
        action={
          <div className="flex flex-wrap gap-2">
            <Link to="/weton/encyclopedia" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5">
              <ArrowLeft className="h-4 w-4" /> Ensiklopedia
            </Link>
            <Button variant="outline" onClick={toggleFavorite} aria-pressed={isFavorite}>
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-400 text-rose-400' : ''}`} />
              {isFavorite ? 'Hapus favorit' : 'Simpan favorit'}
            </Button>
            <Button onClick={handlePdf}><Download className="h-4 w-4" /> Unduh PDF</Button>
          </div>
        }
      />

      {favoriteMessage && (
        <p role="status" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-200">{favoriteMessage}</p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Weton" value={`${day?.name ?? '-'} ${pasaran?.name ?? '-'}`} caption={`${day?.javanese ?? '-'} · ${pasaran?.krama ?? '-'}`} />
        <StatCard label="Total neptu" value={profile.totalNeptu} caption={`${day?.neptu ?? 0} + ${pasaran?.neptu ?? 0}`} />
        <StatCard label="Status verifikasi" value={profile.verification ?? 'tidak tercantum'} caption="Data editorial yang perlu ditelaah" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Makna dalam tradisi" subtitle="Delapan bidang bacaan yang disusun dari kepercayaan Jawa, bukan penilaian ilmiah." icon={<BookOpen className="h-5 w-5" />} />
          <div className="grid gap-3 sm:grid-cols-2">
            {readingFields(profile).map((field) => (
              <div key={field.title} className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
                <h3 className="font-display text-sm text-gold-200">{field.title}</h3>
                {field.items.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">Belum ada catatan.</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {field.items.map((item, index) => (
                      <li key={`${field.title}-${index}`} className="flex gap-2 text-xs leading-relaxed text-slate-300">
                        <span className="mt-0.5 text-gold-400">{index + 1}.</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Neptu" subtitle="Perbandingan nilai hari, pasaran, dan totalnya." icon={<Calculator className="h-5 w-5" />} />
            <NeptuDiagram data={chartData} height={200} />
            <p className="mt-2 text-[11px] text-slate-500">Total dapat melebihi batas sumbu diagram; angka pasti ada pada kartu ringkasan.</p>
            <Link to="/weton" className="mt-4 inline-flex items-center gap-2 text-sm text-gold-300 hover:text-gold-200">
              <Calculator className="h-4 w-4" /> Hitung tanggal lahir
            </Link>
          </Card>

          <Card>
            <CardHeader title="Verifikasi & sumber" subtitle="Metadata editorial dan daftar acuan yang digunakan." icon={<ShieldCheck className="h-5 w-5" />} />
            <div className="flex flex-wrap gap-2">
              <Badge tone={verificationTone(profile.verification)}>{profile.verification ?? 'verifikasi tidak tercantum'}</Badge>
              <Badge tone="gold">{profile.sourceIds?.length ?? 0} sumber</Badge>
            </div>
            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Dibuat</dt><dd className="text-right text-slate-300">{profile.createdAt ?? '—'}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Diperbarui</dt><dd className="text-right text-slate-300">{profile.updatedAt ?? '—'}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-slate-500">ID profil</dt><dd className="break-all text-right text-slate-300">{profile.id}</dd></div>
            </dl>
            <ul className="mt-4 space-y-2">
              {(profile.sourceIds ?? []).length === 0
                ? <li className="text-xs text-slate-500">Tidak ada sumber yang tercantum.</li>
                : profile.sourceIds?.map((sourceId) => <CitedSource key={sourceId} id={sourceId} />)}
            </ul>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader
          title="Bacaan aliran terkait"
          subtitle="Catatan dari aliran primbon tertentu yang terkait dengan weton ini."
          icon={<BookOpen className="h-5 w-5" />}
        />
        {related.length === 0 ? (
          <p className="text-sm text-slate-500">Belum ada catatan tambahan untuk kombinasi weton ini.</p>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {related.map((interpretation) => (
              <article key={interpretation.id} className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
                <div className="flex flex-wrap gap-2">
                  <Badge tone="neutral">{interpretation.school}</Badge>
                  <Badge tone="gold">{interpretation.domain}</Badge>
                  <Badge tone={verificationTone(interpretation.verification)}>{interpretation.verification ?? 'tidak diverifikasi'}</Badge>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">{interpretation.text}</p>
                <p className="mt-3 text-[11px] text-slate-500">
                  Diperbarui {interpretation.updatedAt ?? '—'} · Sumber: {interpretation.sourceIds.join(', ') || 'tidak tercantum'}
                </p>
              </article>
            ))}
          </div>
        )}
      </Card>

      <Disclaimer />
      <p className="px-1 text-xs leading-relaxed text-slate-500">{CULTURAL_DISCLAIMER}</p>
    </div>
  );
}
