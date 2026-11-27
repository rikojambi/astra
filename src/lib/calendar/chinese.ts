import { Lunar, Solar } from 'lunar-javascript';
import { addDaysISO } from '@/lib/utils/date';

const ANIMAL_BY_CHAR: Record<string, { id: string; name: string }> = {
  鼠: { id: 'rat', name: 'Tikus' },
  牛: { id: 'ox', name: 'Kerbau' },
  虎: { id: 'tiger', name: 'Macan' },
  兔: { id: 'rabbit', name: 'Kelinci' },
  龙: { id: 'dragon', name: 'Naga' },
  蛇: { id: 'snake', name: 'Ular' },
  马: { id: 'horse', name: 'Kuda' },
  羊: { id: 'goat', name: 'Kambing' },
  猴: { id: 'monkey', name: 'Monyet' },
  鸡: { id: 'rooster', name: 'Ayam' },
  狗: { id: 'dog', name: 'Anjing' },
  猪: { id: 'pig', name: 'Babi' },
};

const ELEMENT_BY_GAN: Record<string, { id: 'wood' | 'fire' | 'earth' | 'metal' | 'water'; name: string }> = {
  甲: { id: 'wood', name: 'Kayu' },
  乙: { id: 'wood', name: 'Kayu' },
  丙: { id: 'fire', name: 'Api' },
  丁: { id: 'fire', name: 'Api' },
  戊: { id: 'earth', name: 'Tanah' },
  己: { id: 'earth', name: 'Tanah' },
  庚: { id: 'metal', name: 'Logam' },
  辛: { id: 'metal', name: 'Logam' },
  壬: { id: 'water', name: 'Air' },
  癸: { id: 'water', name: 'Air' },
};

export interface BaZiPillars {
  year: string;
  month: string;
  day: string;
  hour?: string;
}

export interface ChineseProfile {
  iso: string;
  lunarDate: string;
  lunarYear: number;
  chineseNewYearISO: string;
  beforeChineseNewYear: boolean;
  ganZhiYear: string;
  animalId: string;
  animalName: string;
  elementId: 'wood' | 'fire' | 'earth' | 'metal' | 'water';
  elementName: string;
  baZi?: BaZiPillars;
  festivals: string[];
}

function makeLunar(iso: string, hour?: number, minute?: number): Lunar {
  const [year, month, day] = iso.split('-').map(Number);
  if (hour === undefined) return Solar.fromYmd(year, month, day).getLunar();
  return Solar.fromYmdHms(year, month, day, hour, minute ?? 0, 0).getLunar();
}

/** Find the Chinese New Year for the lunar year containing the given Gregorian date. */
export function chineseNewYearForDate(iso: string): string {
  // lunar.getYear() sudah mengikuti tahun Imlek: 1 Januari 2023 masih 2022.
  const lunarYear = makeLunar(iso).getYear();
  return Lunar.fromYmd(lunarYear, 1, 1).getSolar().toYmd();
}

export function computeChineseProfile(iso: string, hour?: number, minute?: number): ChineseProfile {
  const lunar = makeLunar(iso, hour, minute);
  const gan = lunar.getYearGan().slice(0, 1);
  const element = ELEMENT_BY_GAN[gan] ?? { id: 'wood' as const, name: 'Kayu' };
  const animal = ANIMAL_BY_CHAR[lunar.getYearShengXiao()] ?? { id: 'rat', name: 'Tikus' };
  // Pemberitahuan "sebelum Imlek" mengacu pada Imlek tahun Gregorian berjalan.
  const gregorianYear = Number(iso.slice(0, 4));
  const cnyOfGregorianYear = Lunar.fromYmd(gregorianYear, 1, 1).getSolar().toYmd();
  const rawBaZi = String(lunar.getBaZi().toString()).split(',').map((part) => part.trim());

  return {
    iso,
    lunarDate: `${lunar.getYear()} ${lunar.getMonthInChinese()} ${lunar.getDayInChinese()}`.trim(),
    lunarYear: lunar.getYear(),
    chineseNewYearISO: cnyOfGregorianYear,
    beforeChineseNewYear: iso < cnyOfGregorianYear,
    // Gan-zhi tahun lunar mengikuti Imlek; pilar BaZi tahun di bawah
    // memakai konvensi Li Chun dari pustaka dan dapat berbeda di Januari/Februari.
    ganZhiYear: lunar.getYearInGanZhi(),
    animalId: animal.id,
    animalName: animal.name,
    elementId: element.id,
    elementName: element.name,
    baZi: {
      year: rawBaZi[0] ?? lunar.getYearInGanZhi(),
      month: rawBaZi[1] ?? lunar.getMonthInGanZhi(),
      day: rawBaZi[2] ?? lunar.getDayInGanZhi(),
      hour: hour === undefined ? undefined : rawBaZi[3] ?? lunar.getTimeInGanZhi(),
    },
    festivals: [...new Set([...lunar.getFestivals(), ...Solar.fromYmd(...(iso.split('-').map(Number) as [number, number, number])).getFestivals()])],
  };
}

/** All Gregorian dates in a year whose Chinese lunar month/day equals the requested pair. */
export function findLunarDates(year: number, lunarMonth: number, lunarDay: number): string[] {
  const result: string[] = [];
  // Mulai dari Imlek tahun yang diminta dan pindai satu tahun lunar penuh.
  const start = chineseNewYearForDate(`${year}-06-01`);
  for (let offset = 0; offset <= 390; offset += 1) {
    const date = addDaysISO(start, offset);
    const lunar = makeLunar(date);
    if (lunar.getMonth() === lunarMonth && lunar.getDay() === lunarDay) result.push(date);
  }
  return result;
}

export function nextChineseNewYear(fromISO: string, count = 5): string[] {
  const result: string[] = [];
  const startYear = Number(fromISO.slice(0, 4));
  for (let year = startYear; year < startYear + count; year += 1) {
    result.push(Lunar.fromYmd(year, 1, 1).getSolar().toYmd());
  }
  return result;
}
