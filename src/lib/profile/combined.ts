import type { CombinedProfile } from '@/types';
import { computeJavaneseDate } from '@/lib/calendar/javanese';
import { computeChineseProfile } from '@/lib/calendar/chinese';
import { computeWesternProfile } from '@/lib/astro/zodiac';
import { getWetonProfile } from '@/lib/data/weton';
import { zodiacSigns } from '@/lib/data/zodiac';
import { chineseZodiac } from '@/lib/data/chineseZodiac';
import { parseClock } from '@/lib/utils/date';

export interface CombinedProfileInput {
  name: string;
  birthDate: string;
  birthTime?: string;
  utcDate?: Date;
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
}

export function buildCombinedProfile(input: CombinedProfileInput): CombinedProfile {
  const javanese = computeJavaneseDate(input.birthDate);
  const chinese = computeChineseProfile(input.birthDate, parseClock(input.birthTime).known ? parseClock(input.birthTime).hours : undefined);
  const western = computeWesternProfile(input.birthDate, input.utcDate);
  const wetonProfile = getWetonProfile(javanese.dayId, javanese.pasaranId);
  const westernData = zodiacSigns.find((sign) => sign.id === western.id) ?? zodiacSigns[0];
  const chineseData = chineseZodiac.find((animal) => animal.id === chinese.animalId) ?? chineseZodiac[0];

  const wetonTraits = wetonProfile?.positiveTraits ?? [];
  const sharedTraits = westernData.traits
    .map((trait) => trait.toLowerCase())
    .filter((trait) => wetonTraits.some((wetonTrait) => normalize(wetonTrait).includes(normalize(trait)) || normalize(trait).includes(normalize(wetonTrait))))
    .slice(0, 4);

  return {
    name: input.name || 'Profil tanpa nama',
    birthDate: input.birthDate,
    weton: {
      label: javanese.weton,
      neptu: javanese.totalNeptu,
      summary: wetonProfile?.summary ?? 'Interpretasi weton belum tersedia; data dapat ditambahkan melalui menu Admin.',
      traits: wetonTraits,
      element: javanese.kurup,
    },
    western: {
      id: western.id,
      name: western.name,
      element: western.element,
      modality: western.modality,
      traits: westernData.traits,
      summary: westernData.description,
    },
    chinese: {
      id: chineseData.id,
      name: chineseData.nameId,
      ganZhi: chinese.ganZhiYear,
      element: chinese.elementName,
      traits: chineseData.positives,
      summary: chineseData.mythology,
      lunarDate: chinese.lunarDate,
    },
    sharedTraits: sharedTraits.length ? sharedTraits : ['Belum ada sifat yang sama persis menurut kosakata data lokal'],
    differences: [
      { system: 'Weton Jawa', note: `Menggunakan siklus 7 hari dan 5 pasaran; neptu ${javanese.totalNeptu}.` },
      { system: 'Zodiak Barat', note: `${western.method === 'solar-longitude' ? 'Longitude Matahari' : 'Konvensi tanggal tropis'} menempatkan profile pada ${western.name}.` },
      { system: 'Shio Tiongkok', note: `Tanggal Imlek menempatkan profile pada ${chineseData.nameId} (${chinese.ganZhiYear}).` },
    ],
    summary: `${input.name || 'Profile'} lahir pada ${input.birthDate}. Pembacaan weton, zodiak Barat, dan shio memakai tiga sistem berbeda; hasilnya dirangkum sebagai refleksi budaya, bukan ramalan ilmiah.`,
  };
}
