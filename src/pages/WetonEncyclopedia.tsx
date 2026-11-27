import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Search, SlidersHorizontal, Table2 } from 'lucide-react';
import { Badge, Card, CardHeader, Disclaimer, EmptyState, Input, PageHeader, Select } from '@/components/ui/primitives';
import { wetonDays, wetonPasaran, wetonProfiles } from '@/lib/data/weton';
import type { WetonProfile } from '@/types';

const NEPTU_BY_KEY: Record<string, WetonProfile> = Object.fromEntries(
  wetonProfiles.map((profile) => [`${profile.dayId}-${profile.pasaranId}`, profile]),
);

export default function WetonEncyclopedia() {
  const [query, setQuery] = useState('');
  const [dayFilter, setDayFilter] = useState('');
  const [pasaranFilter, setPasaranFilter] = useState('');

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return wetonProfiles.filter((profile) => {
      if (dayFilter !== '' && profile.dayId !== Number(dayFilter)) return false;
      if (pasaranFilter !== '' && profile.pasaranId !== Number(pasaranFilter)) return false;
      if (!needle) return true;
      const searchable = [
        profile.title,
        profile.summary,
        ...profile.positiveTraits,
        ...profile.developmentTraits,
      ];
      return searchable.some((text) => text.toLowerCase().includes(needle));
    });
  }, [query, dayFilter, pasaranFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Ensiklopedia · Tradisi Jawa"
        title="Ensiklopedia Weton"
        description="Tiga puluh lima kombinasi hari dan pasaran, disajikan sebagai ringkasan kepercayaan Jawa untuk dipelajari dan dibandingkan."
        action={<Badge tone="gold">{wetonProfiles.length} kombinasi weton</Badge>}
      />

      <Card>
        <CardHeader title="Cari dan saring" subtitle="Cari berdasarkan judul, ringkasan, atau sifat; saring berdasarkan hari dan pasaran." icon={<SlidersHorizontal className="h-5 w-5" />} />
        <div className="grid gap-3 md:grid-cols-3">
          <label className="block space-y-1.5 md:col-span-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pencarian</span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <Input
                className="pl-9"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Mis. sabar, rezeki, Kamis Kliwon…"
              />
            </div>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Hari (7)</span>
            <Select value={dayFilter} onChange={(event) => setDayFilter(event.target.value)}>
              <option value="">Semua hari</option>
              {wetonDays.map((day) => (
                <option key={day.id} value={day.id}>{day.name} ({day.javanese})</option>
              ))}
            </Select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pasaran (5)</span>
            <Select value={pasaranFilter} onChange={(event) => setPasaranFilter(event.target.value)}>
              <option value="">Semua pasaran</option>
              {wetonPasaran.map((pasaran) => (
                <option key={pasaran.id} value={pasaran.id}>{pasaran.name} ({pasaran.krama})</option>
              ))}
            </Select>
          </label>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Menampilkan <span className="font-semibold text-gold-200">{filtered.length}</span> dari {wetonProfiles.length} weton.
        </p>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState title="Tidak ada weton yang cocok" description="Ubah kata kunci atau hapus filter hari dan pasaran untuk melihat seluruh kombinasi." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((profile) => (
            <Link
              key={profile.id}
              to={`/weton/${profile.id}`}
              className="group flex h-full flex-col rounded-2xl border border-gold/15 bg-navy-900/70 p-4 shadow-panel transition hover:border-gold/40 hover:bg-navy-900"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-gold-400">
                    {wetonDays[profile.dayId]?.name} · {wetonPasaran[profile.pasaranId]?.name}
                  </p>
                  <h2 className="mt-1 font-display text-base leading-snug text-gold-100 group-hover:text-gold-200">{profile.title}</h2>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-gold-300" />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone="gold">Neptu {profile.totalNeptu}</Badge>
                <Badge tone="neutral">Hari {wetonDays[profile.dayId]?.neptu} + pasaran {wetonPasaran[profile.pasaranId]?.neptu}</Badge>
              </div>
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-400">{profile.summary}</p>
              <p className="mt-auto pt-4 text-xs text-gold-300">Baca selengkapnya →</p>
            </Link>
          ))}
        </div>
      )}

      <Card>
        <CardHeader
          title="Tabel neptu 7 × 5"
          subtitle="Baris adalah hari Gregorian, kolom adalah pasaran; angka menunjukkan total neptu kombinasi."
          icon={<Table2 className="h-5 w-5" />}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-gold/20 text-left text-xs uppercase tracking-wider text-slate-400">
                <th scope="col" className="px-3 py-2 font-medium">Hari \ Pasaran</th>
                {wetonPasaran.map((pasaran) => (
                  <th key={pasaran.id} scope="col" className="px-3 py-2 text-center font-medium">{pasaran.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {wetonDays.map((day) => (
                <tr key={day.id} className="border-b border-white/5 last:border-0">
                  <th scope="row" className="px-3 py-2 text-left font-medium text-slate-300">
                    {day.name} <span className="text-xs text-slate-500">({day.javanese})</span>
                  </th>
                  {wetonPasaran.map((pasaran) => {
                    const profile = NEPTU_BY_KEY[`${day.id}-${pasaran.id}`];
                    return (
                      <td key={pasaran.id} className="px-3 py-2 text-center">
                        {profile ? (
                          <Link
                            to={`/weton/${profile.id}`}
                            className="inline-flex min-w-9 items-center justify-center rounded-lg border border-gold/20 bg-gold/5 px-2 py-1 text-gold-200 transition hover:border-gold/45 hover:bg-gold/15"
                            aria-label={`${day.name} ${pasaran.name}, total neptu ${profile.totalNeptu}`}
                          >
                            {profile.totalNeptu}
                          </Link>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <BookOpen className="h-3.5 w-3.5" /> Klik angka pada tabel untuk membaca profil weton tersebut.
        </p>
      </Card>

      <Disclaimer />
    </div>
  );
}
