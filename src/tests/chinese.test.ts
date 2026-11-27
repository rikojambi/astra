import { describe, expect, it } from 'vitest';
import {
  chineseNewYearForDate, computeChineseProfile, findLunarDates, nextChineseNewYear,
} from '@/lib/calendar/chinese';
import { chineseZodiac } from '@/lib/data/chineseZodiac';
import { chineseElements } from '@/lib/data/elements';

describe('Kalender dan shio Tiongkok', () => {
  it('menentukan shio dari Imlek, bukan tahun Gregorian', () => {
    const before = computeChineseProfile('2023-01-01');
    expect(before.animalId).toBe('tiger');
    expect(before.beforeChineseNewYear).toBe(true);
    expect(before.chineseNewYearISO).toBe('2023-01-22');

    const after = computeChineseProfile('2023-01-22');
    expect(after.animalId).toBe('rabbit');
    expect(after.beforeChineseNewYear).toBe(false);
    expect(after.elementId).toBe('water');
  });

  it('berpindah shio pada hari Imlek 2024', () => {
    expect(computeChineseProfile('2024-02-09').animalId).toBe('rabbit');
    expect(computeChineseProfile('2024-02-10').animalId).toBe('dragon');
    expect(chineseNewYearForDate('2024-06-01')).toBe('2024-02-10');
    expect(findLunarDates(2024, 1, 1)).toContain('2024-02-10');
  });

  it('menghasilkan empat pilar BaZi hanya bila jam tersedia', () => {
    const withoutTime = computeChineseProfile('1990-04-15');
    expect(withoutTime.baZi?.year).toBeTruthy();
    expect(withoutTime.baZi?.month).toBeTruthy();
    expect(withoutTime.baZi?.day).toBeTruthy();
    expect(withoutTime.baZi?.hour).toBeUndefined();

    const withTime = computeChineseProfile('1990-04-15', 9, 30);
    expect(withTime.baZi?.hour).toBeTruthy();
  });

  it('mencantumkan lima tanggal Imlek berikutnya secara berurutan', () => {
    const dates = nextChineseNewYear('2023-06-01', 3);
    expect(dates).toHaveLength(3);
    expect(dates[0]).toBe('2023-01-22');
    expect(dates[1]).toBe('2024-02-10');
    expect(dates[2]).toBe('2025-01-29');
  });

  it('memiliki dua belas shio dan lima elemen yang lengkap', () => {
    expect(chineseZodiac).toHaveLength(12);
    expect(chineseZodiac.map((animal) => animal.order)).toEqual(Array.from({ length: 12 }, (_, index) => index + 1));
    for (const animal of chineseZodiac) {
      expect(animal.mandarin).toBeTruthy();
      expect(animal.pinyin).toBeTruthy();
      expect(animal.originStory).toBeTruthy();
      expect(animal.years.length).toBeGreaterThan(0);
    }
    expect(chineseElements.map((element) => element.id)).toEqual(['wood', 'fire', 'earth', 'metal', 'water']);
    for (const element of chineseElements) {
      expect(element.productive).toBeTruthy();
      expect(element.controlling).toBeTruthy();
      expect(element.yinYangNotes).toBeTruthy();
    }
  });
});
