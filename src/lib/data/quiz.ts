/** Kuis pengetahuan budaya. Semua jawaban mengikuti algoritma yang didokumentasikan aplikasi. */
export const quizQuestions: Array<{
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  categoryId: string;
}> = [
  {
    id: 'q-neptu-hari-selasa',
    question: 'Berapa nilai neptu untuk hari Selasa dalam tabel yang dipakai aplikasi?',
    options: ['3', '4', '5', '9'],
    answer: 0,
    explanation:
      'Tabel neptu hari: Minggu 5, Senin 4, Selasa 3, Rabu 7, Kamis 8, Jumat 6, Sabtu 9. Jadi Selasa bernilai 3.',
    categoryId: 'philosophy-weton',
  },
  {
    id: 'q-neptu-pasaran-kliwon',
    question: 'Berapa nilai neptu pasaran Kliwon?',
    options: ['8', '4', '5', '7'],
    answer: 0,
    explanation:
      'Tabel neptu pasaran: Legi 5, Pahing 9, Pon 7, Wage 4, Kliwon 8. Jadi Kliwon bernilai 8.',
    categoryId: 'philosophy-weton',
  },
  {
    id: 'q-weton-selasa-kliwon',
    question: 'Berapa total neptu weton Selasa Kliwon?',
    options: ['11', '12', '10', '8'],
    answer: 0,
    explanation: 'Selasa bernilai 3 dan Kliwon bernilai 8, sehingga total neptunya 3 + 8 = 11.',
    categoryId: 'philosophy-weton',
  },
  {
    id: 'q-pegat-pesthi-sisa-nol',
    question: 'Pada metode Pegat–Pesthi (mod 8), kategori apa yang dipakai bila sisa pembagiannya nol?',
    options: ['Pesthi', 'Pegat', 'Ratu', 'Jodoh'],
    answer: 0,
    explanation:
      'Aplikasi membaca sisa nol sebagai delapan sesuai konvensi sumber. Sisa delapan atau nol jatuh pada kategori Pesthi.',
    categoryId: 'comparison',
  },
  {
    id: 'q-wasesa-segara-sisa-tiga',
    question: 'Pada metode Wasesa Segara (mod 7), kategori apa yang sesuai dengan sisa tiga?',
    options: ['Satriya Wibawa', 'Tunggak Semi', 'Wasesa Segara', 'Sumur Sinaba'],
    answer: 0,
    explanation:
      'Urutan mod 7 adalah 1 Wasesa Segara, 2 Tunggak Semi, 3 Satriya Wibawa, 4 Sumur Sinaba, 5 Satria Wirang, 6 Bumi Kepetak, 7 Lebu Ketiup Angin.',
    categoryId: 'comparison',
  },
  {
    id: 'q-zodiac-elemen-api',
    question: 'Tanda zodiak Barat manakah yang termasuk elemen Api?',
    options: ['Aries', 'Taurus', 'Cancer', 'Libra'],
    answer: 0,
    explanation: 'Elemen Api terdiri dari Aries, Leo, dan Sagitarius. Taurus adalah Bumi, Cancer adalah Air, dan Libra adalah Udara.',
    categoryId: 'history-western',
  },
  {
    id: 'q-zodiac-elemen-udara',
    question: 'Tanda zodiak Barat manakah yang termasuk elemen Udara?',
    options: ['Gemini', 'Leo', 'Virgo', 'Scorpio'],
    answer: 0,
    explanation: 'Elemen Udara terdiri dari Gemini, Libra, dan Aquarius. Leo adalah Api, Virgo adalah Bumi, dan Scorpio adalah Air.',
    categoryId: 'history-western',
  },
  {
    id: 'q-zodiac-modalitas-aries',
    question: 'Apa modalitas tanda Aries dalam zodiak Barat?',
    options: ['Cardinal', 'Fixed', 'Mutable', 'Tanpa modalitas'],
    answer: 0,
    explanation:
      'Modalitas Cardinal dimiliki Aries, Cancer, Libra, dan Capricorn. Aries menandai awal musim dalam zodiak tropikal.',
    categoryId: 'history-western',
  },
  {
    id: 'q-imlek-shio-januari-2023',
    question: 'Menurut aturan aplikasi, shio apa yang berlaku untuk kelahiran 1 Januari 2023?',
    options: ['Macan', 'Kelinci', 'Tikus', 'Kerbau'],
    answer: 0,
    explanation:
      'Tahun Baru Imlek 2023 jatuh pada 22 Januari, sehingga 1 Januari 2023 masih berada dalam tahun Macan.',
    categoryId: 'philosophy-shio',
  },
  {
    id: 'q-imlek-aturan-shio',
    question: 'Dari apakah shio ditentukan dalam aplikasi?',
    options: [
      'Tahun Imlek yang berlaku pada tanggal lahir',
      'Tahun Gregorian pada tanggal lahir',
      'Bulan kelahiran',
      'Hari dalam minggu',
    ],
    answer: 0,
    explanation:
      'Shio mengikuti tahun Imlek, bukan 1 Januari Gregorian. Tanggal sebelum Tahun Baru Imlek memakai shio tahun sebelumnya.',
    categoryId: 'chinese-calendar',
  },
  {
    id: 'q-wuku-jumlah',
    question: 'Berapa banyak wuku dalam satu siklus penuh kalender Jawa?',
    options: ['30', '7', '12', '60'],
    answer: 0,
    explanation:
      'Siklus wuku berisi tiga puluh wuku. Karena setiap wuku berlangsung tujuh hari, satu siklus penuh memakan 210 hari.',
    categoryId: 'javanese-calendar',
  },
  {
    id: 'q-wuku-pergantian',
    question: 'Berapa lama satu wuku berlangsung sebelum berganti?',
    options: ['7 hari', '5 hari', '30 hari', '1 tahun'],
    answer: 0,
    explanation: 'Wuku berganti setiap tujuh hari sehingga disebut juga siklus tiga puluh minggu.',
    categoryId: 'javanese-calendar',
  },
  {
    id: 'q-wuxing-sheng',
    question: 'Dalam siklus produksi (sheng) Wu Xing, elemen apakah yang mengikuti Kayu?',
    options: ['Api', 'Tanah', 'Logam', 'Air'],
    answer: 0,
    explanation: 'Urutan sheng adalah Kayu, Api, Tanah, Logam, Air, lalu kembali ke Kayu.',
    categoryId: 'five-elements',
  },
  {
    id: 'q-wuxing-ke',
    question: 'Dalam siklus pengendalian (ke) Wu Xing, elemen apakah yang dikendalikan oleh Kayu?',
    options: ['Tanah', 'Api', 'Air', 'Logam'],
    answer: 0,
    explanation: 'Urutan ke adalah Kayu mengendalikan Tanah, Tanah mengendalikan Air, Air mengendalikan Api, Api mengendalikan Logam, dan Logam mengendalikan Kayu.',
    categoryId: 'five-elements',
  },
  {
    id: 'q-disclaimer-astrologi',
    question: 'Bagaimana aplikasi menyatakan status astrologi dan primbon?',
    options: [
      'Sebagai tradisi dan hiburan, bukan fakta ilmiah',
      'Sebagai metode ilmiah yang sudah terverifikasi',
      'Sebagai pengganti nasihat medis dan hukum',
      'Sebagai hasil pengukuran astronomi',
    ],
    answer: 0,
    explanation:
      'Aplikasi memisahkan perhitungan astronomi dan penanggalan yang dapat diverifikasi dari interpretasi astrologi dan primbon, yang dinyatakan sebagai tradisi.',
    categoryId: 'astronomy-vs-astrology',
  },
];
