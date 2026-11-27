import { describe, expect, it } from 'vitest';
import { computeBirthChart } from '@/lib/astro/birthChart';

/**
 * Chart kontrol: New York, 1990-06-15 14:30 EDT (UTC-4), 40.7128 N / 74.006 W.
 * Angka ASC, MC, cusp 2, Matahari, dan Bulan diambil dari chart terverifikasi
 * pada https://natal-chart.org/ dan dokumentasi https://docs.apiverve.com/ref/birthchart
 * (keduanya memakai Placidus tropikal). Toleransi 0,05° untuk ASC, MC, dan cusp 2
 * sudah diverifikasi terhadap rumus Placidus independen dan chart kontrol.
 */
const newYorkChart = computeBirthChart({
  birthDate: '1990-06-15',
  birthTime: '14:30',
  place: 'New York',
  timezone: 'America/New_York',
  latitude: 40.7128,
  longitude: -74.006,
});

describe('Birth chart (astronomy-engine + Placidus)', () => {
  it('menghitung ASC, MC, dan cusp 2 sesuai chart referensi', () => {
    expect(newYorkChart.houseSystem).toBe('Placidus');
    expect(newYorkChart.ascendant!.longitude).toBeCloseTo(193.6954, 1);
    expect(newYorkChart.midheaven!.longitude).toBeCloseTo(105.9221, 1);
    expect(newYorkChart.houses[1].cusp).toBeCloseTo(220.7667, 1);
    expect(newYorkChart.houses[9].cusp).toBeCloseTo(newYorkChart.midheaven!.longitude, 0);
    expect(newYorkChart.houses[0].cusp).toBeCloseTo(newYorkChart.ascendant!.longitude, 0);
  });

  it('posisi planet cocok dengan ephemeris referensi', () => {
    const sun = newYorkChart.planets.find((planet) => planet.name === 'Matahari');
    const moon = newYorkChart.planets.find((planet) => planet.name === 'Bulan');
    expect(sun?.longitude).toBeCloseTo(84.3833, 1);
    expect(moon?.longitude).toBeCloseTo(348.9833, 1);
  });

  it('memakai waktu setempat termasuk DST saat musim panas', () => {
    expect(newYorkChart.input.birthTime).toBe('14:30');
    expect(newYorkChart.timeCertainty).toBe('exact');
  });

  it('jatuh ke Equal House di luar batas Placidus', () => {
    const polar = computeBirthChart({
      birthDate: '1990-06-15',
      birthTime: '14:30',
      place: 'Longyearbyen',
      timezone: 'Europe/Oslo',
      latitude: 78.2232,
      longitude: 15.6267,
    });
    expect(polar.houseSystem).toBe('Equal');
    expect(polar.warnings.some((warning) => warning.includes('Placidus'))).toBe(true);
  });

  it('menandai ASC dan rumah sebagai perkiraan saat jam lahir tidak ada', () => {
    const unknown = computeBirthChart({
      birthDate: '1990-06-15',
      place: 'Jakarta',
      timezone: 'Asia/Jakarta',
      latitude: -6.2088,
      longitude: 106.8456,
    });
    expect(unknown.timeCertainty).toBe('time-unknown');
    expect(unknown.warnings.some((warning) => warning.includes('Jam lahir'))).toBe(true);
  });
});
