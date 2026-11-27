import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Clock,
  Compass,
  Download,
  Globe2,
  Info,
  MapPin,
  Orbit,
  Sparkles,
  Star,
} from 'lucide-react';
import { Badge, Button, Card, CardHeader, Disclaimer, Field, Input, PageHeader, Select } from '@/components/ui/primitives';
import { BIRTH_CITIES, computeBirthChart, signLabel } from '@/lib/astro/birthChart';
import { ZODIAC_ORDER } from '@/lib/astro/zodiac';
import { buildPdfReport, type ReportSection } from '@/lib/utils/pdf';
import { CULTURAL_DISCLAIMER } from '@/lib/compatibility/engine';
import { formatDateId, isValidISODate } from '@/lib/utils/date';
import type { BirthChart } from '@/types';

const HOUSE_NOTE = 'Sistem rumah Placidus dipakai bila memungkinkan. Pada lintang tinggi (≥66°) atau ketika Placidus tidak terdefinisi, penghitungan otomatis beralih ke Equal House.';
const TIME_NOTE = 'Tanpa jam lahir, posisi Bulan, Ascendant, rumah, dan aspek dihitung pada pukul 12:00 waktu setempat sehingga bersifat perkiraan dan tidak dapat dipakai sebagai data kelahiran yang pasti.';

function formatDegree(value: number): string {
  return `${value.toFixed(2)}°`;
}

function buildChartSections(chart: BirthChart): ReportSection[] {
  return [
    {
      heading: 'Data kelahiran',
      paragraphs: [
        `Tanggal: ${chart.input.birthDate}. Jam: ${chart.input.birthTime || 'tidak diisi'}.`,
        `Tempat: ${chart.input.place}. Zona waktu: ${chart.input.timezone}. Lintang: ${chart.input.latitude}; bujur: ${chart.input.longitude}.`,
        `Sistem rumah: ${chart.houseSystem}. Tingkat kepastian waktu: ${chart.timeCertainty}.`,
      ],
    },
    {
      heading: 'Peringatan waktu',
      paragraphs: chart.warnings.length > 0 ? chart.warnings : ['Tidak ada peringatan khusus dari perhitungan.'],
      bullets: [TIME_NOTE, HOUSE_NOTE],
    },
    {
      heading: 'Posisi planet',
      paragraphs: chart.planets.map((planet) => `${planet.name}: ${signLabel(planet.sign)} ${formatDegree(planet.degreeInSign)} (longitude ${formatDegree(planet.longitude)})${planet.retrogradationNote ? ` — ${planet.retrogradationNote}` : ''}`),
    },
    {
      heading: 'Ascendant, Midheaven, dan rumah',
      paragraphs: [
        chart.ascendant ? `Ascendant: ${signLabel(chart.ascendant.sign)} ${formatDegree(chart.ascendant.longitude)}.` : 'Ascendant tidak tersedia.',
        chart.midheaven ? `Midheaven: ${signLabel(chart.midheaven.sign)} ${formatDegree(chart.midheaven.longitude)}.` : 'Midheaven tidak tersedia.',
      ],
      bullets: chart.houses.map((house) => `Rumah ${house.number}: ${signLabel(house.sign)}, cusp ${formatDegree(house.cusp)}`),
    },
    {
      heading: 'Aspek',
      paragraphs: chart.aspects.length > 0
        ? chart.aspects.map((aspect) => `${aspect.a} — ${aspect.b}: ${aspect.type}, orb ${formatDegree(aspect.orb)}`)
        : ['Tidak ada aspek yang memenuhi batas orb yang ditetapkan.'],
    },
    {
      heading: 'Sumber dan batasan',
      paragraphs: [
        `ID sumber: ${(chart.sourceIds ?? []).join(', ') || 'tidak tercantum'}.`,
        'Posisi planet dihitung memakai astronomy-engine; pembagian tanda, rumah, dan aspek adalah konvensi astrologi. Aplikasi ini tidak membuat klaim prediksi ilmiah.',
        CULTURAL_DISCLAIMER,
      ],
    },
  ];
}

function ChartWheel({ chart }: { chart: BirthChart }) {
  const size = 320;
  const center = size / 2;
  const radius = 128;
  const colors = ['#e2ad47', '#a78bfa', '#38bdf8', '#f472b6', '#34d399', '#fb923c', '#93c5fd', '#facc15', '#c084fc', '#4ade80'];
  const at = (longitude: number, distance: number) => {
    const angle = ((longitude - 90) * Math.PI) / 180;
    return { x: center + distance * Math.cos(angle), y: center + distance * Math.sin(angle) };
  };

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-sm" role="img" aria-label="Roda bagan kelahiran dengan tanda zodiak dan posisi planet">
      <circle cx={center} cy={center} r={radius} fill="rgba(8,18,38,.85)" stroke="rgba(226,173,71,.45)" strokeWidth="1.5" />
      <circle cx={center} cy={center} r={radius - 52} fill="none" stroke="rgba(167,139,250,.35)" strokeWidth="1" />
      <circle cx={center} cy={center} r={radius - 88} fill="none" stroke="rgba(226,173,71,.12)" strokeWidth="1" />
      {ZODIAC_ORDER.map((id, index) => {
        const edge = at(index * 30, radius);
        const inner = at(index * 30, radius - 20);
        const label = at(index * 30 + 15, radius - 34);
        return (
          <g key={id}>
            <line x1={inner.x} y1={inner.y} x2={edge.x} y2={edge.y} stroke="rgba(226,173,71,.25)" strokeWidth="1" />
            <text x={label.x} y={label.y} textAnchor="middle" dominantBaseline="middle" fontSize="8" fill="#c8b6e8">{signLabel(id).slice(0, 3).toUpperCase()}</text>
          </g>
        );
      })}
      {chart.planets.map((planet, index) => {
        const position = at(planet.longitude, radius - 62 + (index % 3) * 12);
        const color = colors[index % colors.length];
        return (
          <g key={planet.name}>
            <circle cx={position.x} cy={position.y} r="4" fill={color} stroke="#050914" strokeWidth="1" />
            <text x={position.x + 6} y={position.y - 5} fontSize="8" fill={color}>{planet.name.slice(0, 3)}</text>
            <title>{`${planet.name} di ${signLabel(planet.sign)} ${formatDegree(planet.degreeInSign)}`}</title>
          </g>
        );
      })}
      {chart.ascendant && (() => {
        const position = at(chart.ascendant.longitude, radius);
        return (
          <g>
            <circle cx={position.x} cy={position.y} r="5.5" fill="none" stroke="#f6dfa0" strokeWidth="2" />
            <text x={position.x} y={position.y - 9} textAnchor="middle" fontSize="8" fill="#f6dfa0">ASC</text>
            <title>{`Ascendant: ${signLabel(chart.ascendant.sign)} ${formatDegree(chart.ascendant.longitude)}`}</title>
          </g>
        );
      })()}
      {chart.midheaven && (() => {
        const position = at(chart.midheaven.longitude, radius);
        return (
          <g>
            <circle cx={position.x} cy={position.y} r="5.5" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x={position.x} y={position.y + 15} textAnchor="middle" fontSize="8" fill="#38bdf8">MC</text>
            <title>{`Midheaven: ${signLabel(chart.midheaven.sign)} ${formatDegree(chart.midheaven.longitude)}`}</title>
          </g>
        );
      })()}
      <text x={center} y={center - 4} textAnchor="middle" fontSize="10" fill="#f6dfa0">ASTRA</text>
      <text x={center} y={center + 10} textAnchor="middle" fontSize="8" fill="#a78bfa">BIRTH CHART</text>
    </svg>
  );
}

export default function BirthChart() {
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [place, setPlace] = useState('Jakarta');
  const [latitude, setLatitude] = useState(String(BIRTH_CITIES[0].latitude));
  const [longitude, setLongitude] = useState(String(BIRTH_CITIES[0].longitude));
  const [timezone, setTimezone] = useState(BIRTH_CITIES[0].timezone);
  const [chart, setChart] = useState<BirthChart | null>(null);
  const [error, setError] = useState('');

  const handlePlace = (value: string) => {
    setPlace(value);
    const city = BIRTH_CITIES.find((item) => item.name === value);
    if (city) {
      setLatitude(String(city.latitude));
      setLongitude(String(city.longitude));
      setTimezone(city.timezone);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidISODate(birthDate)) {
      setError('Tanggal lahir wajib diisi dengan format YYYY-MM-DD yang valid.');
      setChart(null);
      return;
    }
    const lat = Number(latitude);
    const lon = Number(longitude);
    if (latitude.trim() === '' || longitude.trim() === '' || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
      setError('Lintang harus antara -90 dan 90, bujur antara -180 dan 180.');
      setChart(null);
      return;
    }
    if (timezone.trim() === '') {
      setError('Zona waktu wajib diisi, misalnya Asia/Jakarta.');
      setChart(null);
      return;
    }
    try {
      setChart(computeBirthChart({
        birthDate,
        birthTime: birthTime || undefined,
        place,
        timezone: timezone.trim(),
        latitude: lat,
        longitude: lon,
      }));
      setError('');
    } catch (cause) {
      setChart(null);
      setError(cause instanceof Error ? cause.message : 'Bagan kelahiran gagal dihitung.');
    }
  };

  const certaintyTone = chart?.timeCertainty === 'exact' ? 'good' : 'caution';

  return (
    <>
      <PageHeader
        eyebrow="Bagan kelahiran"
        title="Bagan kelahiran: posisi langit saat lahir"
        description="Hitung posisi planet, Ascendant, Midheaven, dua belas rumah, dan aspek dari tanggal, waktu, serta lokasi lahir. Perhitungan astronomi disajikan sebagai referensi budaya astrologi, bukan ramalan ilmiah."
        action={chart ? (
          <Button variant="outline" onClick={() => buildPdfReport(`birth-chart-${chart.input.birthDate}.pdf`, `Bagan Kelahiran ${formatDateId(chart.input.birthDate)}`, buildChartSections(chart))}>
            <Download className="h-4 w-4" /> Ekspor PDF
          </Button>
        ) : undefined}
      />

      <Card>
        <CardHeader title="Data kelahiran" subtitle="Pilih kota untuk mengisi koordinat otomatis, atau isi manual." icon={<MapPin className="h-5 w-5" />} />
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Field label="Tanggal lahir">
            <Input type="date" value={birthDate} onChange={(event) => setBirthDate(event.target.value)} required />
          </Field>
          <Field label="Jam lahir (opsional)" hint="Format 24 jam. Kosongkan bila tidak diketahui.">
            <Input type="time" value={birthTime} onChange={(event) => setBirthTime(event.target.value)} />
          </Field>
          <Field label="Tempat lahir">
            <Select value={place} onChange={(event) => handlePlace(event.target.value)}>
              <option value="manual">Lokasi manual</option>
              {BIRTH_CITIES.map((city) => (
                <option key={city.name} value={city.name}>{city.name}, {city.country}</option>
              ))}
            </Select>
          </Field>
          <Field label="Lintang" hint="Derajat desimal, misalnya -6.2088">
            <Input type="number" step="any" value={latitude} onChange={(event) => setLatitude(event.target.value)} required />
          </Field>
          <Field label="Bujur" hint="Derajat desimal, misalnya 106.8456">
            <Input type="number" step="any" value={longitude} onChange={(event) => setLongitude(event.target.value)} required />
          </Field>
          <Field label="Zona waktu (IANA)" hint="Misalnya Asia/Jakarta">
            <Input type="text" value={timezone} onChange={(event) => setTimezone(event.target.value)} placeholder="Asia/Jakarta" required />
          </Field>
          <div className="flex flex-wrap items-center gap-3 md:col-span-2 lg:col-span-3">
            <Button type="submit"><Orbit className="h-4 w-4" /> Hitung bagan</Button>
            <span className="text-xs text-slate-500">Perhitungan berjalan sepenuhnya di perangkat Anda.</span>
          </div>
        </form>
        {error && <p className="mt-4 flex items-center gap-2 text-sm text-amber-300"><AlertTriangle className="h-4 w-4" /> {error}</p>}
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs leading-relaxed text-slate-300">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
          <p><strong className="text-gold-200">Catatan sistem rumah:</strong> {HOUSE_NOTE}</p>
        </div>
      </Card>

      {!chart && (
        <Card className="mt-5">
          <CardHeader title="Belum ada bagan" subtitle="Isi formulir di atas dan tekan Hitung bagan untuk melihat hasilnya." icon={<CalendarDays className="h-5 w-5" />} />
          <p className="text-sm leading-relaxed text-slate-400">{TIME_NOTE}</p>
        </Card>
      )}

      {chart && (
        <>
          <Card className="mt-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <CardHeader title="Hasil bagan kelahiran" subtitle={`${formatDateId(chart.input.birthDate)} · ${chart.input.birthTime || 'jam tidak diisi'} · ${chart.input.place}`} icon={<Compass className="h-5 w-5" />} />
              <div className="flex flex-wrap gap-2">
                <Badge tone={certaintyTone}>{chart.timeCertainty === 'exact' ? 'Waktu pasti' : chart.timeCertainty === 'approximate' ? 'Waktu perkiraan' : 'Waktu tidak diketahui'}</Badge>
                <Badge tone="gold">Sistem {chart.houseSystem}</Badge>
              </div>
            </div>
            <div className="grid gap-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
              <div>
                <ChartWheel chart={chart} />
                <p className="mt-2 text-center text-xs text-slate-500">Roda menampilkan posisi longitude ekliptika; tanda diberi label tiga huruf pertama.</p>
              </div>
              <div className="space-y-3">
                {chart.warnings.map((warning) => (
                  <div key={warning} className="flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-400/5 p-3.5 text-xs leading-relaxed text-amber-100/85">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <p>{warning}</p>
                  </div>
                ))}
                <div className="rounded-xl border border-white/10 bg-navy-950/40 p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-gold-200"><Clock className="h-4 w-4" /> Kepastian waktu</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{TIME_NOTE}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-gold/20 bg-gold/5 p-4">
                    <p className="text-[11px] uppercase tracking-wider text-slate-500">Ascendant</p>
                    <p className="mt-1 font-display text-xl text-gold-200">{chart.ascendant ? `${signLabel(chart.ascendant.sign)} ${formatDegree(chart.ascendant.longitude)}` : '-'}</p>
                  </div>
                  <div className="rounded-xl border border-cosmic-400/20 bg-cosmic-500/5 p-4">
                    <p className="text-[11px] uppercase tracking-wider text-slate-500">Midheaven (MC)</p>
                    <p className="mt-1 font-display text-xl text-cosmic-400">{chart.midheaven ? `${signLabel(chart.midheaven.sign)} ${formatDegree(chart.midheaven.longitude)}` : '-'}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs uppercase tracking-wider text-slate-500">ID sumber:</span>
                  {(chart.sourceIds ?? []).map((sourceId) => <Badge key={sourceId} tone="neutral">{sourceId}</Badge>)}
                </div>
              </div>
            </div>
          </Card>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <Card className="lg:col-span-2">
              <CardHeader title="Posisi planet" subtitle="Derajat di dalam tanda dan longitude ekliptika." icon={<Star className="h-5 w-5" />} />
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-navy-800/70 text-xs uppercase tracking-wider text-gold-300">
                    <tr>
                      <th scope="col" className="px-3 py-2.5">Planet</th>
                      <th scope="col" className="px-3 py-2.5">Tanda</th>
                      <th scope="col" className="px-3 py-2.5">Derajat dalam tanda</th>
                      <th scope="col" className="px-3 py-2.5">Longitude</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chart.planets.map((planet) => (
                      <tr key={planet.name} className="border-t border-white/5 text-slate-300">
                        <td className="px-3 py-2.5 font-medium text-slate-200">{planet.name}</td>
                        <td className="px-3 py-2.5">{signLabel(planet.sign)}</td>
                        <td className="px-3 py-2.5">{formatDegree(planet.degreeInSign)}</td>
                        <td className="px-3 py-2.5">{formatDegree(planet.longitude)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card>
              <CardHeader title="Dua belas rumah" subtitle={`Cusp menurut sistem ${chart.houseSystem}.`} icon={<Globe2 className="h-5 w-5" />} />
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {chart.houses.map((house) => (
                  <div key={house.number} className="rounded-xl border border-white/10 bg-navy-950/40 p-3">
                    <p className="text-[11px] uppercase tracking-wider text-slate-500">Rumah {house.number}</p>
                    <p className="mt-1 text-sm text-gold-200">{signLabel(house.sign)}</p>
                    <p className="mt-0.5 text-xs text-slate-400">Cusp {formatDegree(house.cusp)}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="Aspek antarplanet" subtitle={`${chart.aspects.length} aspek ditemukan menurut batas orb yang ditetapkan.`} icon={<Sparkles className="h-5 w-5" />} />
              {chart.aspects.length > 0 ? (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {chart.aspects.map((aspect, index) => (
                    <li key={`${aspect.a}-${aspect.b}-${index}`} className="rounded-xl border border-white/10 bg-navy-950/40 px-3 py-2.5 text-sm text-slate-300">
                      <span className="text-gold-200">{aspect.a}</span> — <span className="text-gold-200">{aspect.b}</span>
                      <span className="mt-1 block text-xs text-slate-400">{aspect.type} · orb {formatDegree(aspect.orb)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-400">Tidak ada aspek yang memenuhi batas orb.</p>
              )}
            </Card>
          </div>

          <Card className="mt-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <CardHeader title="Simpan laporan" subtitle="Ringkasan seluruh hasil dalam berkas PDF." icon={<Download className="h-5 w-5" />} />
              <Button variant="outline" onClick={() => buildPdfReport(`birth-chart-${chart.input.birthDate}.pdf`, `Bagan Kelahiran ${formatDateId(chart.input.birthDate)}`, buildChartSections(chart))}>
                <Download className="h-4 w-4" /> Unduh PDF
              </Button>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">Posisi planet berasal dari perhitungan astronomi. Konversi menjadi tanda, rumah, dan aspek adalah konvensi astrologi; aplikasi ini tidak membuat klaim prediksi ilmiah.</p>
          </Card>
        </>
      )}

      <Disclaimer className="mt-5" />
    </>
  );
}
