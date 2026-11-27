import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, BookOpen, CalendarDays, Info, Scale, UsersRound } from 'lucide-react';
import { Badge, Button, Card, CardHeader, Disclaimer, Field, Input, PageHeader, Select, StatCard } from '@/components/ui/primitives';
import { computeJavaneseDate } from '@/lib/calendar/javanese';
import { CULTURAL_DISCLAIMER, compareWeton } from '@/lib/compatibility/engine';
import { sourceRegistry } from '@/lib/data/sources';
import { getWetonProfile, wetonDays, wetonPasaran, wetonProfiles } from '@/lib/data/weton';
import { isValidISODate } from '@/lib/utils/date';
import type { WetonProfile } from '@/types';

type Comparison = ReturnType<typeof compareWeton>;

function wetonLabel(profile: WetonProfile | undefined): string {
  if (!profile) return '—';
  return `${wetonDays[profile.dayId]?.name ?? 'Hari'} ${wetonPasaran[profile.pasaranId]?.name ?? 'Pasaran'}`;
}

function toneFor(tone: 'good' | 'neutral' | 'caution'): 'good' | 'neutral' | 'caution' {
  return tone;
}

export default function Compatibility() {
  const [nameA, setNameA] = useState('');
  const [nameB, setNameB] = useState('');
  const [profileAId, setProfileAId] = useState(wetonProfiles[0]?.id ?? '');
  const [profileBId, setProfileBId] = useState(wetonProfiles[1]?.id ?? wetonProfiles[0]?.id ?? '');
  const [dateA, setDateA] = useState('');
  const [dateB, setDateB] = useState('');
  const [errorA, setErrorA] = useState('');
  const [errorB, setErrorB] = useState('');
  const [formError, setFormError] = useState('');
  const [comparison, setComparison] = useState<Comparison | null>(null);

  const profileA = wetonProfiles.find((item) => item.id === profileAId);
  const profileB = wetonProfiles.find((item) => item.id === profileBId);
  const alternative = comparison?.alternatives[0];
  const sourceIds = comparison
    ? [...new Set([...comparison.primary.sourceIds, ...(alternative?.sourceIds ?? [])])]
    : [];

  function fillFromDate(side: 'A' | 'B', value: string) {
    const setDate = side === 'A' ? setDateA : setDateB;
    const setError = side === 'A' ? setErrorA : setErrorB;
    const setSelected = side === 'A' ? setProfileAId : setProfileBId;
    setDate(value);
    setComparison(null);
    setFormError('');
    if (!value) {
      setError('');
      return;
    }
    if (!isValidISODate(value)) {
      setError('Tanggal harus berupa tanggal ISO yang valid (YYYY-MM-DD).');
      return;
    }
    try {
      const javanese = computeJavaneseDate(value);
      const found = getWetonProfile(javanese.dayId, javanese.pasaranId);
      if (!found) {
        setError('Profil weton untuk tanggal ini belum tersedia.');
        return;
      }
      setSelected(found.id);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Tanggal tidak dapat dikonversi.');
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profileA || !profileB) {
      setFormError('Pilih dua profil weton terlebih dahulu.');
      setComparison(null);
      return;
    }
    try {
      const labelA = wetonLabel(profileA);
      const labelB = wetonLabel(profileB);
      setComparison(compareWeton({
        nameA: nameA.trim() || (dateA ? `Tanggal ${dateA}` : labelA),
        nameB: nameB.trim() || (dateB ? `Tanggal ${dateB}` : labelB),
        neptuA: profileA.totalNeptu,
        neptuB: profileB.totalNeptu,
        wetonA: labelA,
        wetonB: labelB,
      }));
      setFormError('');
    } catch (cause) {
      setComparison(null);
      setFormError(cause instanceof Error ? cause.message : 'Perhitungan kecocokan tidak dapat dilakukan.');
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Weton · Kecocokan"
        title="Kecocokan Weton"
        description="Bandingkan dua weton memakai pembagian neptu mod 8 (utama) dan mod 7 (alternatif). Pilih profil weton langsung atau isi otomatis dari tanggal lahir."
        action={
          <Link to="/weton/encyclopedia" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-gold/30 px-4 py-2 text-sm text-gold-200 transition hover:bg-gold/10">
            <BookOpen className="h-4 w-4" /> Lihat ensiklopedia
          </Link>
        }
      />

      <Card className="border-amber-400/40 bg-amber-400/5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
          <div>
            <h2 className="font-display text-lg text-amber-200">Disclaimer penting</h2>
            <p className="mt-2 text-sm leading-relaxed text-amber-100">{CULTURAL_DISCLAIMER}</p>
            <p className="mt-2 text-sm leading-relaxed text-amber-100/90">
              Hasil petungan weton tidak menentukan keberhasilan hubungan nyata. Komunikasi, kepercayaan, dan keputusan bersama tetap berada di tangan kedua orang yang bersangkutan.
            </p>
            <Disclaimer className="mt-4" />
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Pilih dua weton" subtitle="Nilai neptu diambil dari profil weton yang dipilih, bukan dari nama atau tanggal." icon={<UsersRound className="h-5 w-5" />} />
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="space-y-3 rounded-2xl border border-white/10 bg-navy-950/40 p-4">
              <h3 className="font-display text-base text-gold-200">Profil A</h3>
              <Field label="Nama (opsional)">
                <Input value={nameA} onChange={(event) => { setNameA(event.target.value); setComparison(null); }} placeholder="Nama pertama" />
              </Field>
              <Field label="Weton A" hint="Pilih salah satu dari 35 kombinasi.">
                <Select value={profileAId} onChange={(event) => { setProfileAId(event.target.value); setComparison(null); setFormError(''); }}>
                  {wetonProfiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>{wetonLabel(profile)} — neptu {profile.totalNeptu}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Isi dari tanggal lahir (opsional)" hint="Contoh: 1990-01-01; profil A akan dipilih otomatis.">
                <Input type="date" value={dateA} onChange={(event) => fillFromDate('A', event.target.value)} />
              </Field>
              {errorA && <p role="alert" className="text-xs text-rose-300">{errorA}</p>}
              {profileA && (
                <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                  <Badge tone="gold">{wetonLabel(profileA)}</Badge>
                  <Badge tone="neutral">Neptu {profileA.totalNeptu}</Badge>
                  {dateA && !errorA && <Badge tone="good">Dari tanggal {dateA}</Badge>}
                </div>
              )}
            </section>

            <section className="space-y-3 rounded-2xl border border-white/10 bg-navy-950/40 p-4">
              <h3 className="font-display text-base text-gold-200">Profil B</h3>
              <Field label="Nama (opsional)">
                <Input value={nameB} onChange={(event) => { setNameB(event.target.value); setComparison(null); }} placeholder="Nama kedua" />
              </Field>
              <Field label="Weton B" hint="Pilih salah satu dari 35 kombinasi.">
                <Select value={profileBId} onChange={(event) => { setProfileBId(event.target.value); setComparison(null); setFormError(''); }}>
                  {wetonProfiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>{wetonLabel(profile)} — neptu {profile.totalNeptu}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Isi dari tanggal lahir (opsional)" hint="Contoh: 1990-01-01; profil B akan dipilih otomatis.">
                <Input type="date" value={dateB} onChange={(event) => fillFromDate('B', event.target.value)} />
              </Field>
              {errorB && <p role="alert" className="text-xs text-rose-300">{errorB}</p>}
              {profileB && (
                <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                  <Badge tone="gold">{wetonLabel(profileB)}</Badge>
                  <Badge tone="neutral">Neptu {profileB.totalNeptu}</Badge>
                  {dateB && !errorB && <Badge tone="good">Dari tanggal {dateB}</Badge>}
                </div>
              )}
            </section>
          </div>

          {formError && <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-3.5 py-2.5 text-sm text-rose-200">{formError}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <p className="flex items-center gap-2 text-xs text-slate-500"><Info className="h-4 w-4" /> Kedua metode dihitung dari satu total neptu yang sama.</p>
            <Button type="submit"><Scale className="h-4 w-4" /> Hitung kecocokan</Button>
          </div>
        </form>
      </Card>

      {comparison && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard label="Total neptu" value={comparison.totalNeptu} caption={`${profileA?.totalNeptu ?? 0} + ${profileB?.totalNeptu ?? 0}`} />
            <Card className="p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Hasil utama · {comparison.primary.method}</p>
              <p className="mt-2 font-display text-2xl text-gold-200">{comparison.primary.label}</p>
              <p className="mt-1 text-xs text-slate-500">Sisa pembagian {comparison.primary.key}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs uppercase tracking-wider text-slate-500">Indeks kualitatif</p>
              <p className="mt-2 font-display text-3xl text-gold-200">{comparison.primary.score}</p>
              <p className="mt-1 text-xs text-slate-500">Bukan skor ilmiah atau ukuran keberhasilan hubungan.</p>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader
                title={`Hasil utama: ${comparison.primary.label}`}
                subtitle={`${comparison.primary.method} · sisa ${comparison.primary.key}`}
                icon={<Scale className="h-5 w-5" />}
              />
              <div className="flex flex-wrap gap-2">
                <Badge tone={toneFor(comparison.primary.tone)}>{comparison.primary.label}</Badge>
                <Badge tone="gold">Indeks {comparison.primary.score}</Badge>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">{comparison.primary.meaning}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">{comparison.result.explanation}</p>
              <p className="mt-4 text-xs leading-relaxed text-slate-500">Catatan metode: {comparison.primary.note}</p>
            </Card>

            <Card>
              <CardHeader
                title={alternative ? `Alternatif: ${alternative.label}` : 'Metode alternatif'}
                subtitle={alternative ? `${alternative.method} · sisa ${alternative.key}` : 'Metode alternatif tidak tersedia.'}
                icon={<CalendarDays className="h-5 w-5" />}
              />
              {alternative ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={toneFor(alternative.tone)}>{alternative.label}</Badge>
                    <Badge tone="neutral">Indeks {alternative.score}</Badge>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300">{alternative.meaning}</p>
                  <p className="mt-4 text-xs leading-relaxed text-slate-500">Catatan metode: {alternative.note}</p>
                  <p className="mt-4 text-xs leading-relaxed text-amber-200/80">
                    Pembacaan mod 7 dapat berbeda dari hasil utama mod 8; keduanya ditampilkan apa adanya tanpa menggabungkan rumus baru.
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-500">Tidak ada pembacaan alternatif yang tersedia.</p>
              )}
            </Card>
          </div>

          <Card>
            <CardHeader title="Sumber pembacaan" subtitle="Acuan yang digunakan untuk daftar kategori pada kedua metode." icon={<BookOpen className="h-5 w-5" />} />
            {sourceIds.length === 0 ? (
              <p className="text-sm text-slate-500">Tidak ada sumber yang tercantum.</p>
            ) : (
              <ul className="grid gap-2 md:grid-cols-2">
                {sourceIds.map((sourceId) => {
                  const source = sourceRegistry.find((item) => item.id === sourceId);
                  return (
                    <li key={sourceId} className="rounded-xl border border-white/10 bg-navy-950/40 px-3 py-2.5 text-xs text-slate-300">
                      {source ? (
                        <a href={source.url} target="_blank" rel="noreferrer" className="text-gold-300 hover:text-gold-200">{source.name} ↗</a>
                      ) : (
                        <span>{sourceId}</span>
                      )}
                      {source && <span className="mt-1 block text-slate-500">{source.credibility} · {source.verificationNote}</span>}
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/weton/encyclopedia" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5">
                Pelajari weton <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        </div>
      )}

      <Disclaimer />
    </div>
  );
}
