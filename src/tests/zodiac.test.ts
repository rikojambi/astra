import { describe, expect, it } from 'vitest';
import {
  computeWesternProfile, degreeInSign, isZodiacBoundary, signFromLongitude,
  zodiacByDate, ZODIAC_ORDER,
} from '@/lib/astro/zodiac';
import { zodiacSigns } from '@/lib/data/zodiac';

describe('Zodiak Barat', () => {
  it('mengikuti batas konvensional tanggal tropikal', () => {
    const cases: Array<[string, string]> = [
      ['2024-01-19', 'capricorn'],
      ['2024-01-20', 'aquarius'],
      ['2024-02-18', 'aquarius'],
      ['2024-02-19', 'pisces'],
      ['2024-03-20', 'pisces'],
      ['2024-03-21', 'aries'],
      ['2024-04-19', 'aries'],
      ['2024-04-20', 'taurus'],
      ['2024-12-21', 'sagittarius'],
      ['2024-12-22', 'capricorn'],
    ];
    for (const [iso, expected] of cases) expect(zodiacByDate(iso)).toBe(expected);
  });

  it('menandai tanggal di sekitar batas', () => {
    expect(isZodiacBoundary('2024-03-21')).toBe(true);
    expect(isZodiacBoundary('2024-03-22')).toBe(false);
    expect(isZodiacBoundary('2024-12-22')).toBe(true);
  });

  it('mengubah longitude ekliptika menjadi tanda dan derajat', () => {
    expect(signFromLongitude(0)).toBe('aries');
    expect(signFromLongitude(30)).toBe('taurus');
    expect(signFromLongitude(359)).toBe('pisces');
    expect(signFromLongitude(-1)).toBe('pisces');
    expect(degreeInSign(15.5)).toBe(15.5);
    expect(degreeInSign(-1)).toBe(29);
  });

  it('memakai longitude Matahari bila waktu UTC disediakan', () => {
    const profile = computeWesternProfile('2024-03-20', new Date('2024-03-20T12:00:00Z'));
    expect(profile.method).toBe('solar-longitude');
    expect(profile.sunLongitude).toBeGreaterThanOrEqual(0);
    expect(profile.sunLongitude).toBeLessThan(360);
    expect(profile.id).toBe(signFromLongitude(profile.sunLongitude!));
  });

  it('memiliki dua belas data tanda yang lengkap dan seimbang', () => {
    expect(zodiacSigns).toHaveLength(12);
    expect(new Set(zodiacSigns.map((sign) => sign.id)).size).toBe(12);
    expect(zodiacOrderMatchesData()).toBe(true);
    for (const sign of zodiacSigns) {
      expect(sign.period).toBeTruthy();
      expect(sign.mythology).toBeTruthy();
      expect(sign.history).toBeTruthy();
      expect(sign.funFacts.length).toBeGreaterThan(0);
      expect(sign.sources.length).toBeGreaterThan(0);
    }
    for (const element of ['Fire', 'Earth', 'Air', 'Water']) {
      expect(zodiacSigns.filter((sign) => sign.element === element)).toHaveLength(3);
    }
  });
});

function zodiacOrderMatchesData(): boolean {
  return ZODIAC_ORDER.every((id) => zodiacSigns.some((sign) => sign.id === id));
}
