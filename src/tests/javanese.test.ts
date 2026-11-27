import { describe, expect, it } from 'vitest';
import { computeJavaneseDate, javaneseToGregorian } from '@/lib/calendar/javanese';
import { addDaysISO, isoToEpochDay } from '@/lib/utils/date';

describe('Kalender Jawa (Beauducel port)', () => {
  it('mengubah epoch menjadi 1 Sura 1555 AJ', () => {
    const result = computeJavaneseDate('1633-07-08');
    expect(result.weton).toBe('Jumat Legi');
    expect(result.dina).toBe(1);
    expect(result.wulan).toBe('Sura');
    expect(result.ajYear).toBe(1555);
    expect(result.taun).toBe('Alip');
    expect(result.windu).toBe('Kuntara');
    expect(result.lambang).toBe('Kulawu');
    expect(result.kurup).toContain('Jamingiyah');
    // Sesuai rumur wuku pada weton.m: indeks ke-28 (Kulawu), bukan Sinta.
    expect(result.wuku).toBe('Kulawu');
  });

  it('cocok dengan bagian weton/wuku yang tidak kontroversial untuk 3 Desember 1968', () => {
    // Catatan: contoh di header weton.m menyebut 12 Pasa, tetapi hasil iterasi
    // tabelnya menghasilkan 13 Pasa. Dokumen DATA_SOURCES mencatat konflik ini;
    // test ini hanya mengunci bagian yang sama di kedua sumber.
    const result = computeJavaneseDate('1968-12-03');
    expect(result.weton).toBe('Selasa Kliwon');
    expect(result.wuku).toBe('Julungwangi');
    expect(result.wulan).toBe('Pasa');
    expect(result.ajYear).toBe(1900);
    expect(result.taun).toBe('Ehe');
    expect(result.windu).toBe('Adi');
    expect(result.lambang).toBe('Langkir');
    expect(result.kurup).toContain('Salasiyah');
    expect(result.speculative).toBe(false);
  });

  it('cocok dengan contoh kalender weton.m untuk 1 April 1994', () => {
    const result = computeJavaneseDate('1994-04-01');
    expect(result.weton).toBe('Jumat Kliwon');
    expect(result.wuku).toBe('Sungsang');
    expect(result.dina).toBe(19);
    expect(result.wulan).toBe('Sawal');
    expect(result.ajYear).toBe(1926);
    expect(result.taun).toBe('Je');
    expect(result.windu).toBe('Sancaya');
    expect(result.kurup).toContain('Salasiyah');
  });

  it('menandai tanggal setelah batas kurup sebagai spekulatif', () => {
    expect(computeJavaneseDate('2052-08-25').speculative).toBe(false);
    expect(computeJavaneseDate('2052-08-26').speculative).toBe(true);
  });

  it('konversi balik Masehi → Jawa → Masehi konsisten', () => {
    for (const iso of ['1900-01-01', '1945-08-17', '1968-12-03', '1994-04-01', '2024-02-29', '2050-12-31']) {
      const javanese = computeJavaneseDate(iso);
      const restored = javaneseToGregorian({
        ajYear: javanese.ajYear,
        wulanIndex: ['Sura', 'Sapar', 'Mulud', 'Bakdamulud', 'Jumadilawal', 'Jumadilakir', 'Rejeb', 'Ruwah', 'Pasa', 'Sawal', 'Dulkangidah', 'Besar'].indexOf(javanese.wulan),
        dina: javanese.dina,
      });
      expect(restored).toBe(iso);
    }
  });

  it('siklus harian tetap koheren pada lintas tahun kabisat', () => {
    expect(isoToEpochDay('2024-03-01') - isoToEpochDay('2024-02-28')).toBe(2);
    const day = computeJavaneseDate('2024-02-28');
    const next = computeJavaneseDate('2024-03-01');
    expect(next.dayId).toBe((day.dayId + 2) % 7);
    expect(next.pasaranId).toBe((day.pasaranId + 2) % 5);
  });

  it('hari pertama Sinta sesuai tabel HandWiki/Wikipedia', () => {
    // HandWiki: wuku Sinta hari 1 = Minggu / Tunglé / Pahing.
    // Wikipedia Pawukon: hari 1 = Sri (dasawara), Sri (astawara), Dangu (sangawara).
    const first = computeJavaneseDate('1633-07-24');
    expect(first.weton).toBe('Minggu Pahing');
    expect(first.wuku).toBe('Sinta');
    expect(first.pawukonIndex).toBe(0);
    expect(first.sadwara).toBe('Tungle');
    expect(first.hastawara).toBe('Sri');
    expect(first.sangawara).toBe('Dangu');
    expect(first.dasawara).toBe('Sri');

    const fourth = computeJavaneseDate('1633-07-27');
    expect(fourth.pawukonIndex).toBe(3);
    expect(fourth.sangawara).toBe('Dangu'); // empat hari Dangu berurutan
    const fifth = computeJavaneseDate('1633-07-28');
    expect(fifth.pawukonIndex).toBe(4);
    expect(fifth.sangawara).toBe('Jagur');
    expect(fifth.hastawara).toBe('Rudra');
  });

  it('menyisipkan dua hari Kala pada awal wuku ke-11', () => {
    // iCalendars: "insert two days ... two Kala for the 8-day week"
    // pada awal Dungullan (wuku ke-11), sehingga tiga hari berturut-turut Kala.
    expect(computeJavaneseDate('1633-10-01').hastawara).toBe('Brama');
    for (const iso of ['1633-10-02', '1633-10-03', '1633-10-04']) {
      const day = computeJavaneseDate(iso);
      expect(day.wuku).toBe('Galungan');
      expect(day.hastawara).toBe('Kala');
    }
    expect(computeJavaneseDate('1633-10-05').hastawara).toBe('Uma');
  });

  it('dasawara mengikuti urip pancawara + saptawara + 1', () => {
    // Wikipedia Pawukon: urip 5 hari = 9,7,4,8,5; urip 7 hari = 5,4,3,7,8,6,9;
    // urip 10 hari = 5,2,8,6,4,7,10,3,9,1. Contoh: hari 6 = Manuh.
    const days = ['1633-07-24', '1633-07-25', '1633-07-26', '1633-07-27', '1633-07-28', '1633-07-29'];
    const expected = ['Sri', 'Pati', 'Raja', 'Manuh', 'Duka', 'Manuh'];
    days.forEach((iso, index) => {
      expect(computeJavaneseDate(iso).dasawara, iso).toBe(expected[index]);
    });
  });
});
