export const MS_PER_DAY = 86_400_000;

export interface DateParts {
  year: number;
  month: number;
  day: number;
}

export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function parseDateParts(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

export function isValidISODate(value: string): boolean {
  const parts = parseDateParts(value);
  if (!parts) return false;
  if (parts.month < 1 || parts.month > 12 || parts.day < 1) return false;
  return parts.day <= daysInMonth(parts.year, parts.month);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

/** Days since 1970-01-01, computed in UTC to avoid DST drift. */
export function dateToEpochDay(year: number, month: number, day: number): number {
  return Math.floor(Date.UTC(year, month - 1, day) / MS_PER_DAY);
}

export function isoToEpochDay(iso: string): number {
  const parts = parseDateParts(iso);
  if (!parts || !isValidISODate(iso)) throw new Error(`Tanggal tidak valid: ${iso}`);
  return dateToEpochDay(parts.year, parts.month, parts.day);
}

export function epochDayToDate(epochDay: number): DateParts {
  const date = new Date(epochDay * MS_PER_DAY);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

export function epochDayToISO(epochDay: number): string {
  const { year, month, day } = epochDayToDate(epochDay);
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function addDaysISO(iso: string, days: number): string {
  return epochDayToISO(isoToEpochDay(iso) + days);
}

/** 0 = Minggu, 1 = Senin, ... 6 = Sabtu. */
export function weekdayIndex(iso: string): number {
  return mod(isoToEpochDay(iso) + 4, 7);
}

export function formatDateId(iso: string, options?: Intl.DateTimeFormatOptions): string {
  const parts = parseDateParts(iso);
  if (!parts) return iso;
  const date = new Date(parts.year, parts.month - 1, parts.day);
  return new Intl.DateTimeFormat('id-ID', options ?? { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function monthLabel(month: number): string {
  return new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date(2024, month - 1, 1));
}

export function parseClock(value?: string): { hours: number; minutes: number; known: boolean } {
  if (!value) return { hours: 12, minutes: 0, known: false };
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return { hours: 12, minutes: 0, known: false };
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return { hours: 12, minutes: 0, known: false };
  return { hours, minutes, known: true };
}
