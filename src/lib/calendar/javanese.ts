import { dateToEpochDay, isoToEpochDay, mod, parseDateParts } from '@/lib/utils/date';

/**
 * Port of François Beauducel's Javanese calendar algorithm (BSD-3-Clause).
 * References:
 *  - Karjanto & Beauducel, "An ethnoarithmetic excursion into the Javanese calendar", arXiv:2012.10064
 *  - https://github.com/beaudu/weton (weton.m)
 *
 * Epoch: 8 July 1633 CE = 1 Sura 1555 AJ.
 * Dates after 25 August 2052 are marked speculative because the kurup sequence
 * beyond the fourth kurup is not officially defined.
 */

export const JAVANESE_EPOCH_ISO = '1633-07-08';
export const JAVANESE_DEFINED_LIMIT_ISO = '2052-08-25';

const MATLAB_EPOCH_OFFSET = 719_529; // MATLAB datenum(1970-1-1); Octave/MATLAB uses year 0 origin.
const WETONAN_DAYS = 35;
const WINDU_DAYS = 81 * WETONAN_DAYS; // 2835
const KURUP_MAX_YEAR = 2286;

const PASARAN_SOURCE = ['Pon', 'Wage', 'Kliwon', 'Legi', 'Pahing'] as const;
const PASARAN_ID: Record<string, number> = { Pon: 2, Wage: 3, Kliwon: 4, Legi: 0, Pahing: 1 };
const DINAPITU_SOURCE = ['Senen', 'Selasa', 'Rebo', 'Kemis', 'Jemuwah', 'Setu', 'Ngahad'] as const;
const DINAPITU_ID = [1, 2, 3, 4, 5, 6, 0];
const PADINAN = ['Dite', 'Soma', 'Anggara', 'Buda', 'Respati', 'Sukra', 'Tumpak'] as const;
const WULAN = ['Sura', 'Sapar', 'Mulud', 'Bakdamulud', 'Jumadilawal', 'Jumadilakir', 'Rejeb', 'Ruwah', 'Pasa', 'Sawal', 'Dulkangidah', 'Besar'] as const;
const TAUN = ['Alip', 'Ehe', 'Jimawal', 'Je', 'Dal', 'Be', 'Wawu', 'Jimakir'] as const;
const WINDU = ['Adi', 'Kuntara', 'Sengara', 'Sancaya'] as const;
const LAMBANG = ['Langkir', 'Kulawu'] as const;
export const WUKU_NAMES = [
  'Sinta', 'Landep', 'Wukir', 'Kurantil', 'Tolu', 'Gumbreg', 'Warigalit', 'Warigagung', 'Julungwangi', 'Sungsang',
  'Galungan', 'Kuningan', 'Langkir', 'Mandasiya', 'Julungpujut', 'Pahang', 'Kuruwelut', 'Marakeh', 'Tambir',
  'Medangkungan', 'Maktal', 'Wuye', 'Manahil', 'Prangbakat', 'Bala', 'Wugu', 'Wayang', 'Kulawu', 'Dukut', 'Watugunung',
] as const;
// Sadwara (6) dan saptawara (7) berjalan biasa. Astawara dan sangawara
// memerlukan hari sisipan; dasawara dihitung dari urip pancawara + saptawara.
// Sumber: Kalenderworld, icalendars "The Balinese calendar", Wikipedia Pawukon.
const SADWARA = ['Tungle', 'Aryang', 'Wurukung', 'Paningron', 'Uwas', 'Mawulu'] as const;
const HASTAWARA = ['Sri', 'Indra', 'Guru', 'Yama', 'Rudra', 'Brama', 'Kala', 'Uma'] as const;
// Indeks hasil (urip pancawara + urip saptawara + 1) mod 10.
const DASAWARA = ['Raksasa', 'Pandita', 'Pati', 'Suka', 'Duka', 'Sri', 'Manuh', 'Manusa', 'Raja', 'Dewa'] as const;
const SANGAWARA = ['Dangu', 'Jagur', 'Gigis', 'Kerangan', 'Nohan', 'Wogan', 'Tulus', 'Wurung', 'Dadi'] as const;

/** Dua hari Kala disisipkan di awal wuku ke-11 (posisi 70–72). */
function hastawaraIndex(cyclePosition: number): number {
  if (cyclePosition < 70) return mod(cyclePosition, 8);
  if (cyclePosition < 73) return 6;
  return mod(cyclePosition - 2, 8);
}

/** Empat hari Dangu berurutan di awal siklus (posisi 0–3). */
function sangawaraIndex(cyclePosition: number): number {
  return cyclePosition < 4 ? 0 : mod(cyclePosition - 3, 9);
}

interface KurupInfo {
  number: number;
  start: number;
  end: number;
  shift: number;
  name: string;
  short: string;
  speculative: boolean;
}

const KURUPS: KurupInfo[] = [
  { number: 1, start: 1555, end: 1674, shift: 0, name: 'Jamingiyah', short: 'Aahgi', speculative: false },
  { number: 2, start: 1675, end: 1748, shift: 0, name: 'Kamsiyah', short: 'Amiswon', speculative: false },
  { number: 3, start: 1749, end: 1866, shift: 2, name: 'Arbangiyah', short: 'Aboge', speculative: false },
  { number: 4, start: 1867, end: 1986, shift: 0, name: 'Salasiyah', short: 'Asapon', speculative: false },
  { number: 5, start: 1987, end: 2106, shift: 0, name: 'Isneniyah', short: 'Anenhing', speculative: true },
  { number: 6, start: 2107, end: 2226, shift: 0, name: 'Akadiyah', short: 'Akadgi', speculative: true },
  { number: 7, start: 2227, end: KURUP_MAX_YEAR, shift: 0, name: 'Sabtiyah', short: 'Atuwon', speculative: true },
];

const W354 = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29];
const W355 = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 30];
const WTD1 = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 30];
const WTD2 = [30, 30, 29, 29, 30, 29, 30, 29, 30, 29, 30, 30];
const WTD3 = [30, 30, 29, 29, 29, 29, 30, 29, 30, 29, 30, 30];
const WTD4 = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29];

const WINDu_TABLES: number[][][] = [
  [W354, W355, W354, W354, WTD1, W354, W354, W355],
  [W354, W355, W354, W354, WTD2, W354, W354, W355],
  [W354, W355, W354, W355, WTD3, W354, W354, W355],
  [W354, W355, W354, W355, WTD4, W354, W354, W355],
];

/** Flat list of month lengths indexed from 1555 AJ, 12 entries per year. */
function buildMonthLengths(): { lengths: number[]; cumulative: number[] } {
  const years = KURUP_MAX_YEAR - 1555 + 1;
  const lengths = new Array<number>(years * 12).fill(30);

  KURUPS.forEach((kurup, kurupIndex) => {
    const table = WINDu_TABLES[Math.min(kurupIndex, 3)];
    const cycle = table.flatMap((taun) => taun);
    const repeated = Array.from({ length: 15 }, () => cycle).flat();
    const first = Math.max(kurup.start, 1555);
    const last = Math.min(kurup.end, KURUP_MAX_YEAR);
    const kend = last - first + 1;
    // MATLAB `krp(end,kend)`: last wulan (row 12) of the last taun (column kend).
    repeated[(kend - 1) * 12 + 11] -= 1;
    for (let year = first; year <= last; year += 1) {
      const column = year - kurup.start + kurup.shift;
      const target = (year - 1555) * 12;
      for (let month = 0; month < 12; month += 1) {
        lengths[target + month] = repeated[column * 12 + month];
      }
    }
  });

  const cumulative: number[] = [];
  let total = 0;
  for (const length of lengths) {
    total += length;
    cumulative.push(total);
  }
  return { lengths, cumulative };
}

const { cumulative } = buildMonthLengths();

export interface JavaneseDateResult {
  iso: string;
  dayId: number;
  dayName: string;
  padinan: string;
  pasaranId: number;
  pasaran: string;
  weton: string;
  neptuDay: number;
  neptuPasaran: number;
  totalNeptu: number;
  wuku: string;
  wukuId: number;
  pawukonDay: number;
  pawukonIndex: number; // 0-based, 0 = hari pertama Sinta
  dina: number;
  wulan: string;
  ajYear: number;
  taun: string;
  windu: string;
  lambang: string;
  kurup: string;
  nobleDay?: string;
  speculative: boolean;
  kurupSpeculative: boolean;
  pancawara: string;
  saptawara: string;
  sadwara: string;
  hastawara: string;
  dasawara: string;
  sangawara: string;
  neptuHari: number;
  neptuPasaranValue: number;
}

const NEPTU_DAY = [5, 4, 3, 7, 8, 6, 9];
const NEPTU_PASARAN = [5, 9, 7, 4, 8];

export function computeJavaneseDate(iso: string): JavaneseDateResult {
  const parts = parseDateParts(iso);
  if (!parts) throw new Error(`Format tanggal harus YYYY-MM-DD: ${iso}`);
  const epochDay = dateToEpochDay(parts.year, parts.month, parts.day);
  const epochStart = dateToEpochDay(1633, 7, 8);
  if (epochDay < epochStart) {
    throw new Error('Tanggal sebelum 8 Juli 1633 tidak didukung oleh kalender Sultan Agungan.');
  }
  const dt = epochDay + MATLAB_EPOCH_OFFSET;
  const dti = dt - (epochStart + MATLAB_EPOCH_OFFSET) + 1;
  if (dti > cumulative[cumulative.length - 1]) {
    throw new Error('Tanggal di luar rentang tabel kalender yang tersedia.');
  }

  const pasaranSourceIndex = mod(dt + 2, 5);
  const pasaran = PASARAN_SOURCE[pasaranSourceIndex];
  const pasaranId = PASARAN_ID[pasaran];

  const daySourceIndex = mod(dt + 4, 7);
  const dayId = DINAPITU_ID[daySourceIndex];
  const dayName = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][dayId];

  const wukuIndex0 = mod(Math.floor((dt - 2) / 7) + 25, 30);
  const wuku = WUKU_NAMES[wukuIndex0];

  // Locate Javanese lunar month/year using the cumulative month table.
  let flatIndex = 0;
  while (flatIndex < cumulative.length && cumulative[flatIndex] < dti) flatIndex += 1;
  if (flatIndex >= cumulative.length) throw new Error('Tanggal di luar rentang tabel kalender yang tersedia.');
  const wulanIndex = mod(flatIndex, 12);
  const yearIndex = Math.floor(flatIndex / 12);
  const ajYear = 1555 + yearIndex;
  const previous = flatIndex > 0 ? cumulative[flatIndex - 1] : 0;
  const dina = dti - previous;

  const taunIndex = mod(yearIndex, 8);
  const taun = TAUN[taunIndex];
  // MATLAB: mod(floor(dti/2835)+1,4)+1 and mod(floor(dti/2835)+1,2)+1.
  const winduCycle = Math.floor(dti / WINDU_DAYS) + 1;
  const winduIndex = mod(winduCycle, 4);
  const lambangIndex = mod(winduCycle, 2);
  const kurup = KURUPS.find((item) => ajYear >= item.start && ajYear <= item.end);

  const wukuDayIndex = mod(daySourceIndex + 1, 7); // 0 = Sunday ... 6 = Saturday
  const dayInWuku = wukuDayIndex + 1;
  const cyclePosition = wukuIndex0 * 7 + (dayInWuku - 1);

  let nobleDay: string | undefined;
  if (dina === 1 && wulanIndex === 0) nobleDay = 'Siji Sura';
  if (taunIndex === 0 && wulanIndex === 2 && pasaranSourceIndex === 1) nobleDay = 'Aboge';
  if (taunIndex === 4 && daySourceIndex === 5 && pasaranSourceIndex === 3) nobleDay = 'Daltugi';
  if (wukuIndex0 === 11 && daySourceIndex === 5 && pasaranSourceIndex === 2) nobleDay = 'Kuningan';
  if (wukuIndex0 === 28 && daySourceIndex === 1 && pasaranSourceIndex === 2) nobleDay = 'Hanggara Asih';
  if (wukuIndex0 === 29 && daySourceIndex === 4 && pasaranSourceIndex === 2) nobleDay = 'Dina Mulya';
  if (daySourceIndex === 4 && pasaranSourceIndex === 3) nobleDay = nobleDay ?? 'Dina Purnama';

  return {
    iso,
    dayId,
    dayName,
    padinan: PADINAN[dayId],
    pasaranId,
    pasaran,
    weton: `${dayName} ${pasaran}`,
    neptuDay: NEPTU_DAY[dayId],
    neptuPasaran: NEPTU_PASARAN[pasaranId],
    totalNeptu: NEPTU_DAY[dayId] + NEPTU_PASARAN[pasaranId],
    wuku,
    wukuId: wukuIndex0 + 1,
    pawukonDay: cyclePosition + 1,
    pawukonIndex: cyclePosition,
    dina,
    wulan: WULAN[wulanIndex],
    ajYear,
    taun,
    windu: WINDU[winduIndex],
    lambang: LAMBANG[lambangIndex],
    kurup: kurup ? (kurup.speculative ? `Kurup ${kurup.number} (${kurup.short}, speculative)` : `${kurup.name} (${kurup.short})`) : 'Kurup tidak terdefinisi',
    nobleDay,
    speculative: isoToEpochDay(iso) > isoToEpochDay(JAVANESE_DEFINED_LIMIT_ISO),
    kurupSpeculative: Boolean(kurup?.speculative),
    pancawara: pasaran,
    saptawara: PADINAN[dayId],
    sadwara: SADWARA[mod(cyclePosition, 6)],
    hastawara: HASTAWARA[hastawaraIndex(cyclePosition)],
    dasawara: DASAWARA[mod(NEPTU_PASARAN[pasaranId] + NEPTU_DAY[dayId] + 1, 10)],
    sangawara: SANGAWARA[sangawaraIndex(cyclePosition)],
    neptuHari: NEPTU_DAY[dayId],
    neptuPasaranValue: NEPTU_PASARAN[pasaranId],
  };
}

export interface JavaneseDateInput {
  ajYear: number;
  wulanIndex: number; // 0-based
  dina: number; // 1-based
}

/** Inverse conversion where the month table is defined. */
export function javaneseToGregorian({ ajYear, wulanIndex, dina }: JavaneseDateInput): string {
  if (ajYear < 1555 || wulanIndex < 0 || wulanIndex > 11 || dina < 1) {
    throw new Error('Input tanggal Jawa tidak valid.');
  }
  const flat = (ajYear - 1555) * 12 + wulanIndex;
  if (flat >= cumulative.length) throw new Error('Tahun Jawa di luar rentang tabel.');
  const monthLength = (flat === 0 ? cumulative[0] : cumulative[flat] - cumulative[flat - 1]);
  if (dina > monthLength) throw new Error(`Wulan ini hanya memiliki ${monthLength} hari.`);
  const daysFromEpoch = (flat === 0 ? 0 : cumulative[flat - 1]) + dina - 1;
  const iso = new Date((dateToEpochDay(1633, 7, 8) + daysFromEpoch) * 86_400_000).toISOString().slice(0, 10);
  return iso;
}

export function listWetonCombinations(): Array<{ dayId: number; pasaranId: number; label: string; totalNeptu: number }> {
  const result: Array<{ dayId: number; pasaranId: number; label: string; totalNeptu: number }> = [];
  for (let dayId = 0; dayId < 7; dayId += 1) {
    for (let pasaranId = 0; pasaranId < 5; pasaranId += 1) {
      const day = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][dayId];
      const pasaran = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'][pasaranId];
      result.push({ dayId, pasaranId, label: `${day} ${pasaran}`, totalNeptu: NEPTU_DAY[dayId] + NEPTU_PASARAN[pasaranId] });
    }
  }
  return result;
}
