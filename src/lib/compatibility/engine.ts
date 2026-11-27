import type { CombinedProfile, CompatibilityResult } from '@/types';
import { getRule } from '@/lib/data/compatibilityRules';
import { chineseZodiac, clashPairs, harmPairs, liuHePairs, sanHeGroups } from '@/lib/data/chineseZodiac';
import { zodiacSigns } from '@/lib/data/zodiac';
import { mod } from '@/lib/utils/date';

export const CULTURAL_DISCLAIMER =
  'Hasil ini merupakan pembacaan tradisi/kepercayaan dan hiburan. Bukan bukti ilmiah, tidak memprediksi masa depan, dan tidak menentukan keberhasilan hubungan nyata.';

const TONE_SCORE: Record<'good' | 'neutral' | 'caution', number> = {
  good: 78,
  neutral: 55,
  caution: 35,
};

export interface WetonCompatibilityInput {
  nameA: string;
  nameB: string;
  neptuA: number;
  neptuB: number;
  wetonA: string;
  wetonB: string;
}

export interface MethodReading {
  method: string;
  key: string;
  label: string;
  meaning: string;
  tone: 'good' | 'neutral' | 'caution';
  score: number;
  sourceIds: string[];
  note: string;
}

function normalizePair(a: string, b: string): string {
  return [a, b].sort().join('|');
}

/** Modulo 8: Pegat, Ratu, Jodoh, Topo, Tinari, Padu, Sujanan, Pesthi. */
export function readWetonMod8(totalNeptu: number): MethodReading {
  const rule = getRule('weton-mod8');
  if (!rule) throw new Error('Aturan weton mod 8 tidak tersedia.');
  const key = String(mod(totalNeptu, 8) || 8);
  const outcome = rule.outcomes[key];
  return {
    method: rule.method,
    key,
    label: outcome.label,
    meaning: outcome.meaning,
    tone: outcome.tone,
    score: TONE_SCORE[outcome.tone],
    sourceIds: rule.sourceIds,
    note: rule.notes,
  };
}

/** Modulo 7: Wasesa Segara, Tunggak Semi, Satriya Wibawa, dan lainnya. */
export function readWetonMod7(totalNeptu: number): MethodReading {
  const rule = getRule('weton-mod7');
  if (!rule) throw new Error('Aturan weton mod 7 tidak tersedia.');
  const key = String(mod(totalNeptu, 7) || 7);
  const outcome = rule.outcomes[key];
  return {
    method: rule.method,
    key,
    label: outcome.label,
    meaning: outcome.meaning,
    tone: outcome.tone,
    score: TONE_SCORE[outcome.tone],
    sourceIds: rule.sourceIds,
    note: rule.notes,
  };
}

export function compareWeton(input: WetonCompatibilityInput): {
  totalNeptu: number;
  primary: MethodReading;
  alternatives: MethodReading[];
  result: CompatibilityResult;
} {
  const totalNeptu = input.neptuA + input.neptuB;
  const primary = readWetonMod8(totalNeptu);
  const alternative = readWetonMod7(totalNeptu);
  const result: CompatibilityResult = {
    id: `weton-${normalizePair(input.wetonA, input.wetonB)}-${Date.now()}`,
    system: 'weton',
    profileA: input.wetonA,
    profileB: input.wetonB,
    method: primary.method,
    score: primary.score,
    label: primary.label,
    explanation: `${input.nameA || 'Profil A'} (${input.wetonA}, neptu ${input.neptuA}) dan ${input.nameB || 'Profil B'} (${input.wetonB}, neptu ${input.neptuB}) memiliki total neptu ${totalNeptu}. ${primary.meaning}`,
    alternatives: [{ method: alternative.method, label: alternative.label, explanation: alternative.meaning }],
    sourceIds: [...primary.sourceIds, ...alternative.sourceIds],
    verification: 'needs-review',
    createdAt: new Date().toISOString(),
    notes: `${CULTURAL_DISCLAIMER} Metode lain dapat memberi pembacaan berbeda; keduanya ditampilkan tanpa mengarang rumus baru.`,
  };
  return { totalNeptu, primary, alternatives: [alternative], result };
}

export function compareWestern(signA: string, signB: string): CompatibilityResult {
  const rule = getRule('western-elements');
  if (!rule) throw new Error('Aturan zodiak Barat tidak tersedia.');
  const a = zodiacSigns.find((item) => item.id === signA);
  const b = zodiacSigns.find((item) => item.id === signB);
  if (!a || !b) throw new Error('Tanda zodiak tidak dikenal.');

  const friendly: Record<string, string[]> = {
    Fire: ['Fire', 'Air'],
    Air: ['Fire', 'Air'],
    Earth: ['Earth', 'Water'],
    Water: ['Earth', 'Water'],
  };
  let key: 'harmonious' | 'balanced' | 'challenging';
  if (friendly[a.element].includes(b.element)) key = 'harmonious';
  else if (a.modality === b.modality) key = 'challenging';
  else key = 'balanced';
  const outcome = rule.outcomes[key];

  return {
    id: `western-${normalizePair(signA, signB)}-${Date.now()}`,
    system: 'western',
    profileA: a.name,
    profileB: b.name,
    method: rule.method,
    score: TONE_SCORE[outcome.tone],
    label: outcome.label,
    explanation: `${a.name} (${a.element}, ${a.modality}) dan ${b.name} (${b.element}, ${b.modality}): ${outcome.meaning}`,
    alternatives: [],
    sourceIds: rule.sourceIds,
    verification: 'needs-review',
    createdAt: new Date().toISOString(),
    notes: CULTURAL_DISCLAIMER,
  };
}

export function compareChinese(animalA: string, animalB: string): CompatibilityResult {
  const rule = getRule('chinese-relationships');
  if (!rule) throw new Error('Aturan shio tidak tersedia.');
  const a = chineseZodiac.find((item) => item.id === animalA);
  const b = chineseZodiac.find((item) => item.id === animalB);
  if (!a || !b) throw new Error('Shio tidak dikenal.');

  const pair = normalizePair(animalA, animalB);
  const inSanHe = sanHeGroups.some((group) => group.includes(animalA) && group.includes(animalB));
  const inLiuHe = liuHePairs.some(([left, right]) => normalizePair(left, right) === pair);
  const inClash = clashPairs.some(([left, right]) => normalizePair(left, right) === pair);
  const inHarm = harmPairs.some(([left, right]) => normalizePair(left, right) === pair);
  const key = inLiuHe ? 'liu-he' : inSanHe ? 'san-he' : inClash ? 'clash' : inHarm ? 'harm' : 'neutral';
  const outcome = rule.outcomes[key];

  return {
    id: `chinese-${pair}-${Date.now()}`,
    system: 'chinese',
    profileA: a.nameId,
    profileB: b.nameId,
    method: rule.method,
    score: TONE_SCORE[outcome.tone],
    label: outcome.label,
    explanation: `${a.nameId} dan ${b.nameId}: ${outcome.meaning}`,
    alternatives: [],
    sourceIds: rule.sourceIds,
    verification: 'needs-review',
    createdAt: new Date().toISOString(),
    notes: `${CULTURAL_DISCLAIMER} ${rule.notes}`,
  };
}

export function compareCombinedProfiles(a: CombinedProfile, b: CombinedProfile): {
  result: CompatibilityResult;
  readings: CompatibilityResult[];
} {
  const weton = compareWeton({
    nameA: a.name,
    nameB: b.name,
    wetonA: a.weton.label,
    wetonB: b.weton.label,
    neptuA: a.weton.neptu,
    neptuB: b.weton.neptu,
  });
  const western = compareWestern(a.western.id, b.western.id);
  const chinese = compareChinese(a.chinese.id, b.chinese.id);
  const readings = [weton.result, western, chinese];
  const average = Math.round(readings.reduce((sum, item) => sum + item.score, 0) / readings.length);
  const result: CompatibilityResult = {
    id: `combined-${Date.now()}`,
    system: 'combined',
    profileA: a.name,
    profileB: b.name,
    method: 'Perbandingan tiga sistem (ringkasan kualitatif)',
    score: average,
    label: average >= 70 ? 'Cenderung selaras' : average >= 50 ? 'Cenderung seimbang' : 'Cenderung perlu perhatian',
    explanation: `Weton: ${weton.primary.label}. Zodiak Barat: ${western.label}. Shio: ${chinese.label}. Angka ringkasan hanyalah indeks penyajian dari kategori kualitatif, bukan skor ilmiah.`,
    alternatives: readings,
    sourceIds: [...new Set(readings.flatMap((item) => item.sourceIds ?? []))],
    verification: 'needs-review',
    createdAt: new Date().toISOString(),
    notes: CULTURAL_DISCLAIMER,
  };
  return { result, readings };
}

export function buildWesternMatrix(): string[][] {
  return zodiacSigns.map((row) => zodiacSigns.map((column) => compareWestern(row.id, column.id).label));
}

export function buildChineseMatrix(): string[][] {
  return chineseZodiac.map((row) => chineseZodiac.map((column) => compareChinese(row.id, column.id).label));
}
