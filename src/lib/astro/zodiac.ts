import { Body, Ecliptic, GeoVector } from 'astronomy-engine';
import type { Element, Modality } from '@/types';
import { parseDateParts } from '@/lib/utils/date';

export const ZODIAC_ORDER = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
] as const;

export const ZODIAC_META: Record<string, { name: string; nameId: string; element: Element; modality: Modality; startMonth: number; startDay: number }> = {
  aries: { name: 'Aries', nameId: 'Aries', element: 'Fire', modality: 'Cardinal', startMonth: 3, startDay: 21 },
  taurus: { name: 'Taurus', nameId: 'Taurus', element: 'Earth', modality: 'Fixed', startMonth: 4, startDay: 20 },
  gemini: { name: 'Gemini', nameId: 'Gemini', element: 'Air', modality: 'Mutable', startMonth: 5, startDay: 21 },
  cancer: { name: 'Cancer', nameId: 'Cancer', element: 'Water', modality: 'Cardinal', startMonth: 6, startDay: 21 },
  leo: { name: 'Leo', nameId: 'Leo', element: 'Fire', modality: 'Fixed', startMonth: 7, startDay: 23 },
  virgo: { name: 'Virgo', nameId: 'Virgo', element: 'Earth', modality: 'Mutable', startMonth: 8, startDay: 23 },
  libra: { name: 'Libra', nameId: 'Libra', element: 'Air', modality: 'Cardinal', startMonth: 9, startDay: 23 },
  scorpio: { name: 'Scorpio', nameId: 'Scorpio', element: 'Water', modality: 'Fixed', startMonth: 10, startDay: 23 },
  sagittarius: { name: 'Sagittarius', nameId: 'Sagitarius', element: 'Fire', modality: 'Mutable', startMonth: 11, startDay: 22 },
  capricorn: { name: 'Capricorn', nameId: 'Caprikorn', element: 'Earth', modality: 'Cardinal', startMonth: 12, startDay: 22 },
  aquarius: { name: 'Aquarius', nameId: 'Aquarius', element: 'Air', modality: 'Fixed', startMonth: 1, startDay: 20 },
  pisces: { name: 'Pisces', nameId: 'Pisces', element: 'Water', modality: 'Mutable', startMonth: 2, startDay: 19 },
};

/** Conventional tropical date-range method. Documented convention, not an astronomical ephemeris. */
export function zodiacByDate(iso: string): string {
  const parts = parseDateParts(iso);
  if (!parts) throw new Error(`Tanggal tidak valid: ${iso}`);
  const value = parts.month * 100 + parts.day;
  const starts = ZODIAC_ORDER.map((id) => {
    const meta = ZODIAC_META[id];
    return meta.startMonth * 100 + meta.startDay;
  });
  // Siklus membungkus akhir Desember ke awal Januari; Capricorn dan Pisces
  // keduanya melintasi batas tahun Gregorian.
  for (let index = 0; index < ZODIAC_ORDER.length; index += 1) {
    const current = starts[index];
    const next = starts[(index + 1) % ZODIAC_ORDER.length];
    const inRange = current < next
      ? value >= current && value < next
      : value >= current || value < next;
    if (inRange) return ZODIAC_ORDER[index];
  }
  return 'capricorn';
}

export function signFromLongitude(longitude: number): string {
  const normalized = ((longitude % 360) + 360) % 360;
  return ZODIAC_ORDER[Math.floor(normalized / 30) % 12];
}

export function degreeInSign(longitude: number): number {
  return Math.round((((longitude % 30) + 30) % 30) * 100) / 100;
}

export interface WesternProfile {
  id: string;
  name: string;
  element: Element;
  modality: Modality;
  method: 'conventional-dates' | 'solar-longitude';
  sunLongitude?: number;
  note: string;
}

export function computeWesternProfile(iso: string, utcDate?: Date): WesternProfile {
  let id: string;
  let method: WesternProfile['method'];
  let sunLongitude: number | undefined;

  if (utcDate && !Number.isNaN(utcDate.getTime())) {
    // astronomy-engine tidak menyediakan longitude heliosentris Matahari;
    // gunakan vektor geosentris seperti pada perhitungan birth chart.
    sunLongitude = Ecliptic(GeoVector(Body.Sun, utcDate, true)).elon;
    id = signFromLongitude(sunLongitude);
    method = 'solar-longitude';
  } else {
    id = zodiacByDate(iso);
    method = 'conventional-dates';
  }
  const meta = ZODIAC_META[id];
  return {
    id,
    name: meta.name,
    element: meta.element,
    modality: meta.modality,
    method,
    sunLongitude,
    note: method === 'solar-longitude'
      ? 'Ditentukan dari longitude ekliptika Matahari pada waktu kelahiran.'
      : 'Ditentukan dengan konvensi tanggal tropikal umum; untuk tanggal di sekitar pergantian, gunakan jam dan tempat lahir.',
  };
}

export function isZodiacBoundary(iso: string): boolean {
  const parts = parseDateParts(iso);
  if (!parts) return false;
  return Object.values(ZODIAC_META).some((meta) => meta.startMonth === parts.month && meta.startDay === parts.day);
}
