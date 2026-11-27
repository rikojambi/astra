import { describe, expect, it } from 'vitest';
import {
  buildChineseMatrix, buildWesternMatrix, compareChinese, compareCombinedProfiles,
  compareWeton, compareWestern, readWetonMod7, readWetonMod8,
} from '@/lib/compatibility/engine';
import { buildCombinedProfile } from '@/lib/profile/combined';
import { getCosmicDay } from '@/lib/calendar/daily';
import { todayISO } from '@/lib/utils/date';

describe('Mesin kecocokan dan profil gabungan', () => {
  it('membaca mod 8 dan mod 7 tanpa mengarang rumus', () => {
    expect(readWetonMod8(22).key).toBe('6');
    expect(readWetonMod8(22).label).toBe('Padu');
    expect(readWetonMod8(16).key).toBe('8');
    expect(readWetonMod8(16).label).toBe('Pesthi');
    expect(readWetonMod7(22).key).toBe('1');
    expect(readWetonMod7(22).label).toBe('Wasesa Segara');
    expect(readWetonMod7(21).key).toBe('7');
    expect(readWetonMod7(21).label).toBe('Lebu Ketiup Angin');
  });

  it('membandingkan dua weton dan menyertakan alternatif', () => {
    const result = compareWeton({
      nameA: 'A', nameB: 'B', wetonA: 'Selasa Kliwon', wetonB: 'Jumat Legi', neptuA: 11, neptuB: 11,
    });
    expect(result.totalNeptu).toBe(22);
    expect(result.primary.label).toBe('Padu');
    expect(result.alternatives[0].label).toBe('Wasesa Segara');
    expect(result.result.notes).toContain('tidak menentukan keberhasilan hubungan nyata');
  });

  it('membandingkan zodiak Barat dengan elemen dan modalitas', () => {
    expect(compareWestern('aries', 'cancer').label).toBe('Menantang');
    expect(compareWestern('aries', 'gemini').label).toBe('Selaras');
    expect(compareWestern('aries', 'taurus').label).toBe('Seimbang');
    expect(buildWesternMatrix()).toHaveLength(12);
  });

  it('membandingkan shio dengan relasi tradisional', () => {
    expect(compareChinese('rat', 'ox').label).toContain('Liu He');
    expect(compareChinese('tiger', 'horse').label).toContain('San He');
    expect(compareChinese('rat', 'horse').label).toContain('Clash');
    expect(compareChinese('rat', 'rabbit').label).toBe('Netral');
    expect(buildChineseMatrix()).toHaveLength(12);
  });

  it('membangun profil gabungan dan perbandingan tiga sistem', () => {
    const a = buildCombinedProfile({ name: 'Andi', birthDate: '1990-01-01' });
    const b = buildCombinedProfile({ name: 'Budi', birthDate: '1992-08-20' });
    expect(a.weton.label).toBeTruthy();
    expect(a.western.name).toBeTruthy();
    expect(a.chinese.ganZhi).toBeTruthy();
    expect(a.sharedTraits.length).toBeGreaterThan(0);
    const { result, readings } = compareCombinedProfiles(a, b);
    expect(readings).toHaveLength(3);
    expect(result.system).toBe('combined');
    expect(result.score).toBeGreaterThan(0);
    expect(result.notes).toContain('Bukan bukti ilmiah');
  });

  it('menyusun kalender kosmik harian dengan catatan batas', () => {
    const today = getCosmicDay(todayISO());
    expect(today.iso).toBe(todayISO());
    expect(today.javanese.weton).toBeTruthy();
    expect(today.chinese.animalId).toBeTruthy();
    expect(today.western.id).toBeTruthy();
    expect(Array.isArray(today.notes)).toBe(true);
  });
});
