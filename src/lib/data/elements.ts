import type { ChineseElement, Wuku } from '@/types';

/**
 * Lima unsur (wu xing) dalam tradisi Tiongkok.
 * Siklus saling menghasilkan (sheng) dan saling menguasai (ke) adalah
 * kerangka interpretasi astrologi tradisional, bukan hukum ilmiah.
 */
export const chineseElements: ChineseElement[] = [
  {
    id: 'wood',
    name: 'Wood',
    nameId: 'Kayu',
    pinyin: 'mù',
    color: '#2E7D32',
    season: 'Musim semi',
    direction: 'Timur',
    character: '木',
    productive: 'Dalam siklus saling menghasilkan, Kayu memberi makan Api seperti kayu yang menjadi bahan bakar; tafsir tradisional memakainya sebagai gambaran pertumbuhan yang memberi energi.',
    controlling: 'Dalam siklus saling menguasai, Kayu menahan Tanah, seolah akar mengikat dan menopang lapisan tanah agar tidak longsor.',
    yinYangNotes: 'Kayu terbagi atas cabang 寅 (Yang) dan 卯 (Yin). Keduanya dipandang dalam tradisi sebagai tahap awal tumbuhnya energi pada musim semi.',
  },
  {
    id: 'fire',
    name: 'Fire',
    nameId: 'Api',
    pinyin: 'huǒ',
    color: '#D62828',
    season: 'Musim panas',
    direction: 'Selatan',
    character: '火',
    productive: 'Api dianggap menghasilkan Tanah dalam siklus saling menghasilkan, karena abu hasil pembakaran dipandang kembali menjadi bagian dari tanah.',
    controlling: 'Api menguasai Logam dalam siklus saling menguasai, karena panas dipercaya mampu melebur dan membentuk logam.',
    yinYangNotes: 'Api hadir sebagai cabang 巳 (Yin) dan 午 (Yang), yang dalam tafsir tradisional melambangkan puncak energi panas dalam siklus tahunan.',
  },
  {
    id: 'earth',
    name: 'Earth',
    nameId: 'Tanah',
    pinyin: 'tǔ',
    color: '#8D6E63',
    season: 'Transisi antarmusim, terutama akhir musim panas',
    direction: 'Tengah',
    character: '土',
    productive: 'Tanah melahirkan Logam dalam siklus saling menghasilkan, karena mineral dan bijih dipandang berasal dari dalam bumi.',
    controlling: 'Tanah menahan Air dalam siklus saling menguasai, seperti tanggul yang membendung dan mengarahkan aliran air.',
    yinYangNotes: 'Tanah muncul pada cabang 丑 dan 未 (Yin) serta 辰 dan 戌 (Yang). Keempatnya menandai masa transisi antarmusim dalam kalender tradisional.',
  },
  {
    id: 'metal',
    name: 'Metal',
    nameId: 'Logam',
    pinyin: 'jīn',
    color: '#9AA5B1',
    season: 'Musim gugur',
    direction: 'Barat',
    character: '金',
    productive: 'Logam dianggap menghasilkan Air dalam siklus saling menghasilkan, karena permukaan logam dipandang dapat mengembun dan meneteskan air.',
    controlling: 'Logam memotong Kayu dalam siklus saling menguasai, menjadi lambang penguasaan alat terhadap tumbuhan menurut tafsir tradisional.',
    yinYangNotes: 'Logam terbagi atas cabang 申 (Yang) dan 酉 (Yin). Keduanya menandai fase menyusutnya energi menjelang musim dingin.',
  },
  {
    id: 'water',
    name: 'Water',
    nameId: 'Air',
    pinyin: 'shuǐ',
    color: '#1565C0',
    season: 'Musim dingin',
    direction: 'Utara',
    character: '水',
    productive: 'Air menyuburkan Kayu dalam siklus saling menghasilkan, sehingga tumbuhan dianggap tumbuh kembali setelah menerima kelembapan.',
    controlling: 'Air memadamkan Api dalam siklus saling menguasai, menjadi pasangan penguasaan yang paling dikenal dalam tafsir tradisional.',
    yinYangNotes: 'Air hadir sebagai cabang 亥 (Yin) dan 子 (Yang), menutup siklus cabang bumi sebelum energi Kayu mulai tumbuh lagi.',
  },
];

/**
 * Tiga puluh wuku dalam perhitungan kalender Jawa-Bali.
 * Makna di bawah merupakan ringkasan tafsir tradisional, bukan pernyataan ilmiah.
 * Urutan dimulai dari Sinta dan ditutup oleh Watugunung.
 */
export const wukuList: Wuku[] = [
  {
    id: 1,
    name: 'Sinta',
    meaning: 'Awal siklus wuku; dalam tradisi Jawa dipandang sebagai masa menyucikan niat dan membuka lembaran baru.',
  },
  {
    id: 2,
    name: 'Landep',
    meaning: 'Disebut berasal dari kata landep atau tajam; tafsir tradisional mengaitkannya dengan kejernihan pikir dan ketajaman keputusan.',
  },
  {
    id: 3,
    name: 'Wukir',
    meaning: 'Dikaitkan dengan gunung, sehingga melambangkan ketenangan, keteguhan, dan kekuatan batin dalam kepercayaan Jawa.',
  },
  {
    id: 4,
    name: 'Kurantil',
    meaning: 'Dalam tafsir tradisional dipandang sebagai masa yang menguji kesabaran dan menuntut kehati-hatian dalam bertindak.',
  },
  {
    id: 5,
    name: 'Tolu',
    meaning: 'Waktu yang secara tradisional dianggap sesuai untuk menetapkan tujuan, menyusun rencana, dan menyatukan pendapat.',
  },
  {
    id: 6,
    name: 'Gumbreg',
    meaning: 'Dalam kepercayaan Jawa, wuku ini melambangkan keramaian, pergerakan sosial, dan dinamika yang perlu diimbangi.',
  },
  {
    id: 7,
    name: 'Warigalit',
    meaning: 'Dikaitkan dengan ikan kecil; lambang kesederhanaan, keuletan, dan rezeki yang diperoleh sedikit demi sedikit.',
  },
  {
    id: 8,
    name: 'Warigagung',
    meaning: 'Dikaitkan dengan ikan besar, melambangkan kelimpahan rezeki dan pengaruh yang semakin luas menurut tafsir tradisional.',
  },
  {
    id: 9,
    name: 'Julungwangi',
    meaning: 'Disebut berasal dari ikan yang harum; secara tradisional dipandang membawa kabar baik dan suasana yang menyenangkan.',
  },
  {
    id: 10,
    name: 'Sungsang',
    meaning: 'Secara harfiah berarti terbalik; tafsir tradisional mengingatkan pada perubahan arah atau pembalikan keadaan.',
  },
  {
    id: 11,
    name: 'Galungan',
    meaning: 'Wuku yang terkenal dalam tradisi Bali sebagai perayaan kemenangan dharma atas adharma dan penghormatan terhadap leluhur.',
  },
  {
    id: 12,
    name: 'Kuningan',
    meaning: 'Masa yang mengikuti Galungan, dipandang sebagai hari penyucian, penghormatan leluhur, dan penutup rangkaian perayaan.',
  },
  {
    id: 13,
    name: 'Langkir',
    meaning: 'Dikaitkan dengan bukit atau gunung kecil, melambangkan keteguhan, perlindungan, dan tempat bertumpu dalam tafsir Jawa.',
  },
  {
    id: 14,
    name: 'Mandasiya',
    meaning: 'Dalam tafsir tradisional sering dipandang kurang menguntungkan untuk memulai usaha besar, sehingga dianjurkan lebih berhati-hati.',
  },
  {
    id: 15,
    name: 'Julungpujut',
    meaning: 'Dikaitkan dengan daya tarik dan keinginan yang menguat; tradisi membacanya sebagai masa untuk menjaga niat tetap jernih.',
  },
  {
    id: 16,
    name: 'Pahang',
    meaning: 'Berkaitan dengan panah, melambangkan arah tujuan, fokus, dan kecepatan dalam mencapai sasaran menurut tafsir tradisional.',
  },
  {
    id: 17,
    name: 'Kuruwelut',
    meaning: 'Dalam kepercayaan Jawa dipandang sebagai masa yang rawan gangguan, sehingga dianjurkan bersikap waspada dan sabar.',
  },
  {
    id: 18,
    name: 'Marakeh',
    meaning: 'Disebut pula Marekeh; tafsir tradisional mengaitkannya dengan kemarau, penghematan, dan pengelolaan sumber daya.',
  },
  {
    id: 19,
    name: 'Tambir',
    meaning: 'Wuku yang dianggap membawa rezeki dan kemudahan dalam usaha, terutama bila disertai kerja yang tekun.',
  },
  {
    id: 20,
    name: 'Medangkungan',
    meaning: 'Dikaitkan dengan ketinggian dan pandangan jauh, melambangkan cita-cita yang diraih melalui usaha bertahap.',
  },
  {
    id: 21,
    name: 'Maktal',
    meaning: 'Secara tradisional dipandang sebagai masa yang agak lesu, cocok untuk istirahat, evaluasi, dan menyusun kembali tenaga.',
  },
  {
    id: 22,
    name: 'Wuye',
    meaning: 'Dalam tradisi Jawa sering dianggap membawa gangguan ringan, sehingga disarankan menjaga kehati-hatian dalam pergaulan.',
  },
  {
    id: 23,
    name: 'Manahil',
    meaning: 'Dikaitkan dengan hati dan perasaan, menjadi pengingat tradisional untuk melakukan introspeksi dan menjaga kejujuran batin.',
  },
  {
    id: 24,
    name: 'Prangbakat',
    meaning: 'Berkaitan dengan sapi dan dunia pertanian, melambangkan produktivitas, kekuatan kerja, dan hasil bumi.',
  },
  {
    id: 25,
    name: 'Bala',
    meaning: 'Dalam tafsir tradisional dianggap sebagai wuku yang berat atau penuh beban, sehingga menganjurkan kesabaran dan ketawakalan.',
  },
  {
    id: 26,
    name: 'Wugu',
    meaning: 'Dikaitkan dengan tanaman dan hasil bumi, melambangkan kesuburan, pertumbuhan, dan rezeki yang berkelanjutan.',
  },
  {
    id: 27,
    name: 'Wayang',
    meaning: 'Dipandang sebagai masa pertunjukan dan hiburan; segala sesuatu terasa bersifat sementara, seperti lakon wayang.',
  },
  {
    id: 28,
    name: 'Kulawu',
    meaning: 'Berada menjelang ujung siklus, dianggap sebagai masa pendinginan, penyelesaian, dan penutupan urusan.',
  },
  {
    id: 29,
    name: 'Dukut',
    meaning: 'Dikaitkan dengan ranting kecil, melambangkan awal pertumbuhan yang masih rapuh dan perlu dirawat dengan sabar.',
  },
  {
    id: 30,
    name: 'Watugunung',
    meaning: 'Penutup siklus tiga puluh wuku; dalam mitologi Jawa dikaitkan dengan raksasa Watugunung dan menjadi penanda awal tahun baru Jawa.',
  },
];
