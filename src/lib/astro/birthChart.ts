import { AstroTime, Body, Ecliptic, e_tilt, GeoVector, SiderealTime } from 'astronomy-engine';
import type { BirthChart } from '@/types';
import { degreeInSign, signFromLongitude, ZODIAC_META } from '@/lib/astro/zodiac';
import { mod, parseClock, parseDateParts } from '@/lib/utils/date';

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

export interface BirthCity {
  name: string;
  country: string;
  timezone: string;
  latitude: number;
  longitude: number;
}

export const BIRTH_CITIES: BirthCity[] = [
  { name: 'Jakarta', country: 'Indonesia', timezone: 'Asia/Jakarta', latitude: -6.2088, longitude: 106.8456 },
  { name: 'Yogyakarta', country: 'Indonesia', timezone: 'Asia/Jakarta', latitude: -7.7956, longitude: 110.3695 },
  { name: 'Surabaya', country: 'Indonesia', timezone: 'Asia/Jakarta', latitude: -7.2575, longitude: 112.7521 },
  { name: 'Bandung', country: 'Indonesia', timezone: 'Asia/Jakarta', latitude: -6.9175, longitude: 107.6191 },
  { name: 'Semarang', country: 'Indonesia', timezone: 'Asia/Jakarta', latitude: -6.9667, longitude: 110.4167 },
  { name: 'Medan', country: 'Indonesia', timezone: 'Asia/Jakarta', latitude: 3.5952, longitude: 98.6722 },
  { name: 'Makassar', country: 'Indonesia', timezone: 'Asia/Makassar', latitude: -5.1402, longitude: 119.4327 },
  { name: 'Denpasar', country: 'Indonesia', timezone: 'Asia/Makassar', latitude: -8.6705, longitude: 115.2126 },
  { name: 'Jayapura', country: 'Indonesia', timezone: 'Asia/Jayapura', latitude: -2.5335, longitude: 140.6999 },
  { name: 'Singapore', country: 'Singapura', timezone: 'Asia/Singapore', latitude: 1.3521, longitude: 103.8198 },
  { name: 'Kuala Lumpur', country: 'Malaysia', timezone: 'Asia/Kuala_Lumpur', latitude: 3.139, longitude: 101.6869 },
  { name: 'Bangkok', country: 'Thailand', timezone: 'Asia/Bangkok', latitude: 13.7563, longitude: 100.5018 },
  { name: 'Hanoi', country: 'Vietnam', timezone: 'Asia/Ho_Chi_Minh', latitude: 21.0278, longitude: 105.8342 },
  { name: 'Beijing', country: 'Tiongkok', timezone: 'Asia/Shanghai', latitude: 39.9042, longitude: 116.4074 },
  { name: 'Shanghai', country: 'Tiongkok', timezone: 'Asia/Shanghai', latitude: 31.2304, longitude: 121.4737 },
  { name: 'Hong Kong', country: 'Tiongkok', timezone: 'Asia/Hong_Kong', latitude: 22.3193, longitude: 114.1694 },
  { name: 'Taipei', country: 'Taiwan', timezone: 'Asia/Taipei', latitude: 25.033, longitude: 121.5654 },
  { name: 'Tokyo', country: 'Jepang', timezone: 'Asia/Tokyo', latitude: 35.6762, longitude: 139.6503 },
  { name: 'Seoul', country: 'Korea Selatan', timezone: 'Asia/Seoul', latitude: 37.5665, longitude: 126.978 },
  { name: 'Mumbai', country: 'India', timezone: 'Asia/Kolkata', latitude: 19.076, longitude: 72.8777 },
  { name: 'Dubai', country: 'UEA', timezone: 'Asia/Dubai', latitude: 25.2048, longitude: 55.2708 },
  { name: 'London', country: 'Inggris', timezone: 'Europe/London', latitude: 51.5072, longitude: -0.1276 },
  { name: 'Paris', country: 'Prancis', timezone: 'Europe/Paris', latitude: 48.8566, longitude: 2.3522 },
  { name: 'Berlin', country: 'Jerman', timezone: 'Europe/Berlin', latitude: 52.52, longitude: 13.405 },
  { name: 'New York', country: 'AS', timezone: 'America/New_York', latitude: 40.7128, longitude: -74.006 },
  { name: 'Los Angeles', country: 'AS', timezone: 'America/Los_Angeles', latitude: 34.0522, longitude: -118.2437 },
  { name: 'Sydney', country: 'Australia', timezone: 'Australia/Sydney', latitude: -33.8688, longitude: 151.2093 },
];

const PLANETS: Array<{ key: Body; name: string }> = [
  { key: Body.Sun, name: 'Matahari' },
  { key: Body.Moon, name: 'Bulan' },
  { key: Body.Mercury, name: 'Merkurius' },
  { key: Body.Venus, name: 'Venus' },
  { key: Body.Mars, name: 'Mars' },
  { key: Body.Jupiter, name: 'Yupiter' },
  { key: Body.Saturn, name: 'Saturnus' },
  { key: Body.Uranus, name: 'Uranus' },
  { key: Body.Neptune, name: 'Neptunus' },
  { key: Body.Pluto, name: 'Pluto' },
];

/** Convert wall-clock time in an IANA timezone to a UTC instant. */
export function zonedTimeToUtc(iso: string, time: string, timeZone: string): Date {
  const parts = parseDateParts(iso);
  const clock = parseClock(time);
  if (!parts) throw new Error('Tanggal lahir tidak valid.');
  const guess = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, clock.hours, clock.minutes, 0));
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    });
    const values = Object.fromEntries(formatter.formatToParts(guess).filter((part) => part.type !== 'literal').map((part) => [part.type, Number(part.value)]));
    const asUtc = Date.UTC(values.year, values.month - 1, values.day, values.hour % 24, values.minute, values.second);
    return new Date(guess.getTime() - (asUtc - guess.getTime()));
  } catch {
    return guess;
  }
}

function eclipticLongitudeFromRA(ra: number, obliquity: number): number {
  // Meeus 13.3 untuk β = 0: tan(λ) = sin(α) / (cos(α) cos(ε)).
  return mod(Math.atan2(Math.sin(ra * RAD), Math.cos(ra * RAD) * Math.cos(obliquity * RAD)) * DEG, 360);
}

function ascendantFromRamc(ramc: number, latitude: number, obliquity: number): number {
  // Meeus 14.2 / Explanatory Supplement: titik timur yang berada di atas horison.
  const y = Math.cos(ramc * RAD);
  const x = -(Math.sin(obliquity * RAD) * Math.tan(latitude * RAD) + Math.cos(obliquity * RAD) * Math.sin(ramc * RAD));
  return mod(Math.atan2(y, x) * DEG, 360);
}

/**
 * Cusp Placidus: bagi busur semi-diurnal/nocturnal menjadi tiga bagian waktu.
 * Rumus iteratif: cos(H0) = ∓sin(RA)·tan(φ)·tan(ε), dengan tanda negatif untuk
 * cusp di atas horison (11/12) dan positif untuk cusp di bawah horison (2/3).
 */
function iteratePlacidus(ramc: number, latitude: number, obliquity: number, initial: number, divisor: number, nocturnal: boolean): number {
  let ra = mod(ramc + initial, 360);
  const tanProduct = Math.tan(latitude * RAD) * Math.tan(obliquity * RAD);
  for (let i = 0; i < 60; i += 1) {
    const signed = Math.sin(ra * RAD) * tanProduct;
    const argument = Math.max(-1, Math.min(1, nocturnal ? signed : -signed));
    const arc = Math.acos(argument) * DEG;
    const next = mod(ramc + (nocturnal ? 180 - arc / divisor : arc / divisor), 360);
    let diff = next - ra;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    ra = next;
    if (Math.abs(diff) < 1e-9) break;
  }
  return eclipticLongitudeFromRA(ra, obliquity);
}

export interface BirthChartInput {
  birthDate: string;
  birthTime?: string;
  place: string;
  timezone: string;
  latitude: number;
  longitude: number;
}

export function computeBirthChart(input: BirthChartInput): BirthChart {
  const clock = parseClock(input.birthTime);
  const utc = clock.known
    ? zonedTimeToUtc(input.birthDate, input.birthTime!, input.timezone)
    : zonedTimeToUtc(input.birthDate, '12:00', input.timezone);
  // astronomy-engine menyediakan GAST (jam sidereal) dan kemiringan ekliptika
  // pada epoch permintaan; keduanya dipakai untuk sudut dan sistem rumah.
  const astroTime = new AstroTime(utc);
  const ramc = mod(SiderealTime(astroTime) * 15 + input.longitude, 360);
  const obliquity = e_tilt(astroTime).tobl;
  const warnings: string[] = [];

  const planets = PLANETS.map(({ key, name }) => {
    const vector = GeoVector(key, astroTime, true);
    const ecliptic = Ecliptic(vector);
    return {
      name,
      sign: signFromLongitude(ecliptic.elon),
      longitude: Math.round(ecliptic.elon * 100) / 100,
      degreeInSign: degreeInSign(ecliptic.elon),
    };
  });

  const mcLongitude = eclipticLongitudeFromRA(ramc, obliquity);
  let ascLongitude = ascendantFromRamc(ramc, input.latitude, obliquity);
  // ASC harus berada dalam 180° pertama setelah MC menurut urutan zodiak.
  if (mod(ascLongitude - mcLongitude, 360) > 180) ascLongitude = mod(ascLongitude + 180, 360);
  const useEqual = Math.abs(Math.tan(input.latitude * RAD) * Math.tan(obliquity * RAD)) >= 1;
  if (useEqual) warnings.push('Placidus tidak terdefinisi pada lintang ini; sistem rumah diganti ke Equal House.');
  if (!clock.known) warnings.push('Jam lahir tidak tersedia. Bulan, Ascendant, rumah, dan aspek dihitung pada 12:00 waktu setempat dan ditandai perkiraan.');

  let houses: BirthChart['houses'];
  let houseSystem: BirthChart['houseSystem'];
  if (useEqual) {
    houseSystem = 'Equal';
    houses = Array.from({ length: 12 }, (_, index) => {
      const cusp = mod(ascLongitude + index * 30, 360);
      return { number: index + 1, sign: signFromLongitude(cusp), cusp: Math.round(cusp * 100) / 100 };
    });
  } else {
    houseSystem = 'Placidus';
    const c11 = iteratePlacidus(ramc, input.latitude, obliquity, 30, 3, false);
    const c12 = iteratePlacidus(ramc, input.latitude, obliquity, 60, 1.5, false);
    const c2 = iteratePlacidus(ramc, input.latitude, obliquity, 120, 1.5, true);
    const c3 = iteratePlacidus(ramc, input.latitude, obliquity, 150, 3, true);
    const cusps = [
      ascLongitude, c2, c3, mod(mcLongitude + 180, 360),
      mod(c11 + 180, 360), mod(c12 + 180, 360), mod(ascLongitude + 180, 360),
      mod(c2 + 180, 360), mod(c3 + 180, 360), mcLongitude, c11, c12,
    ];
    houses = cusps.map((cusp, index) => {
      const value = mod(cusp, 360);
      return { number: index + 1, sign: signFromLongitude(value), cusp: Math.round(value * 100) / 100 };
    });
  }

  const aspectDefinitions = [
    { type: 'Konjungsi', angle: 0, orb: 8 },
    { type: 'Sekstil', angle: 60, orb: 6 },
    { type: 'Segi empat', angle: 90, orb: 8 },
    { type: 'Segitiga', angle: 120, orb: 10 },
    { type: 'Oposisi', angle: 180, orb: 10 },
  ];
  const aspects: BirthChart['aspects'] = [];
  for (let i = 0; i < planets.length; i += 1) {
    for (let j = i + 1; j < planets.length; j += 1) {
      let difference = Math.abs(planets[i].longitude - planets[j].longitude);
      if (difference > 180) difference = 360 - difference;
      for (const definition of aspectDefinitions) {
        const orb = Math.abs(difference - definition.angle);
        if (orb <= definition.orb) {
          aspects.push({ a: planets[i].name, b: planets[j].name, type: definition.type, orb: Math.round(orb * 100) / 100 });
          break;
        }
      }
    }
  }

  return {
    id: `chart-${input.birthDate}-${input.birthTime ?? 'unknown'}`,
    input,
    houseSystem,
    timeCertainty: clock.known ? 'exact' : 'time-unknown',
    planets,
    ascendant: { sign: signFromLongitude(ascLongitude), longitude: Math.round(ascLongitude * 100) / 100 },
    midheaven: { sign: signFromLongitude(mcLongitude), longitude: Math.round(mcLongitude * 100) / 100 },
    houses,
    aspects,
    warnings,
    verification: 'unverified',
    sourceIds: ['src-astronomy-engine', 'src-astro-placidus'],
    createdAt: new Date().toISOString(),
  };
}

export function signLabel(id: string): string {
  const meta = ZODIAC_META[id];
  return meta ? meta.name : id;
}
