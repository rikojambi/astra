import { computeJavaneseDate } from '@/lib/calendar/javanese';
import { computeChineseProfile } from '@/lib/calendar/chinese';
import { computeWesternProfile, isZodiacBoundary } from '@/lib/astro/zodiac';
import { zodiacSigns } from '@/lib/data/zodiac';
import { chineseZodiac } from '@/lib/data/chineseZodiac';

export interface CosmicDay {
  iso: string;
  gregorianWeekday: string;
  javanese: ReturnType<typeof computeJavaneseDate>;
  chinese: ReturnType<typeof computeChineseProfile>;
  western: ReturnType<typeof computeWesternProfile>;
  festivals: string[];
  nobleDay?: string;
  notes: string[];
}

const GREGORIAN_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function getCosmicDay(iso: string): CosmicDay {
  const javanese = computeJavaneseDate(iso);
  const chinese = computeChineseProfile(iso);
  const western = computeWesternProfile(iso);
  const notes: string[] = [];
  if (javanese.speculative) notes.push('Konversi Jawa di luar batas kurup resmi (25 Agustus 2052) bersifat spekulatif.');
  if (javanese.kurupSpeculative && !javanese.speculative) notes.push('Kurup setelah 1986 merupakan ekstrapolasi; tanggal masih sebelum batas resmi.');
  if (chinese.beforeChineseNewYear) notes.push('Tanggal ini terjadi sebelum Imlek, sehingga shio tahunya masih tahun lunar sebelumnya.');
  if (isZodiacBoundary(iso)) notes.push('Tanggal berada dekat batas konvensional zodiak Barat; gunakan jam dan tempat lahir untuk penentuan astronomis.');
  if (western.method === 'conventional-dates') notes.push('Zodiak Barat memakai konvensi tanggal tropikal umum.');

  return {
    iso,
    gregorianWeekday: GREGORIAN_DAYS[javanese.dayId],
    javanese,
    chinese,
    western,
    festivals: chinese.festivals,
    nobleDay: javanese.nobleDay,
    notes,
  };
}

export function getZodiacDetail(id: string) {
  return zodiacSigns.find((sign) => sign.id === id);
}

export function getChineseDetail(id: string) {
  return chineseZodiac.find((animal) => animal.id === id);
}
