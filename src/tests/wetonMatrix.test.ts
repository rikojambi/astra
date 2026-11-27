import { describe, expect, it } from 'vitest';
import { computeJavaneseDate, javaneseToGregorian, listWetonCombinations } from '@/lib/calendar/javanese';
import { wetonProfiles } from '@/lib/data/weton';
import { addDaysISO } from '@/lib/utils/date';

describe('Matriks weton dan kalender Jawa', () => {
  it('menghasilkan tiga puluh lima kombinasi unik dengan neptu benar', () => {
    const combinations = listWetonCombinations();
    expect(combinations).toHaveLength(35);
    expect(new Set(combinations.map((item) => item.label)).size).toBe(35);
    expect(combinations.find((item) => item.label === 'Selasa Kliwon')?.totalNeptu).toBe(11);
    expect(combinations.find((item) => item.label === 'Minggu Legi')?.totalNeptu).toBe(10);
    expect(combinations.find((item) => item.label === 'Kamis Wage')?.totalNeptu).toBe(12);
  });

  it('data profil mencakup seluruh kombinasi', () => {
    const combinations = listWetonCombinations();
    expect(wetonProfiles).toHaveLength(35);
    for (const combination of combinations) {
      const profile = wetonProfiles.find((item) => item.dayId === combination.dayId && item.pasaranId === combination.pasaranId);
      expect(profile, `profil ${combination.label}`).toBeDefined();
      expect(profile!.totalNeptu).toBe(combination.totalNeptu);
      expect(profile!.positiveTraits.length).toBeGreaterThan(0);
      expect(profile!.developmentTraits.length).toBeGreaterThan(0);
      expect(profile!.summary).toBeTruthy();
    }
  });

  it('berputar melalui 35 weton berturut-turut melintasi tahun kabiat', () => {
    const labels = new Set<string>();
    let iso = '2023-12-01';
    for (let index = 0; index < 35; index += 1) {
      labels.add(computeJavaneseDate(iso).weton);
      iso = addDaysISO(iso, 1);
    }
    expect(labels.size).toBe(35);
  });

  it('menangani 29 Februari dan konversi balik', () => {
    const leap = computeJavaneseDate('2024-02-29');
    expect(leap.dayName).toBe('Kamis');
    expect(javaneseToGregorian({ ajYear: leap.ajYear, wulanIndex: monthIndex(leap.wulan), dina: leap.dina })).toBe('2024-02-29');
  });

  it('konversi balik Masehi → Jawa → Masehi konsisten pada beberapa titik', () => {
    for (const iso of ['1633-07-08', '1968-12-03', '1994-04-01', '2026-11-27', '2052-08-25']) {
      const javanese = computeJavaneseDate(iso);
      const roundTrip = javaneseToGregorian({
        ajYear: javanese.ajYear,
        wulanIndex: monthIndex(javanese.wulan),
        dina: javanese.dina,
      });
      expect(roundTrip, iso).toBe(iso);
    }
  });

  it('menolak tanggal sebelum epoch dan setelah batas tabel', () => {
    expect(() => computeJavaneseDate('1633-07-07')).toThrow();
    expect(computeJavaneseDate('2052-08-25').speculative).toBe(false);
    expect(computeJavaneseDate('2052-08-26').speculative).toBe(true);
    expect(() => javaneseToGregorian({ ajYear: 1554, wulanIndex: 0, dina: 1 })).toThrow();
  });
});

function monthIndex(name: string): number {
  return ['Sura', 'Sapar', 'Mulud', 'Bakdamulud', 'Jumadilawal', 'Jumadilakir', 'Rejeb', 'Ruwah', 'Pasa', 'Sawal', 'Dulkangidah', 'Besar'].indexOf(name);
}
