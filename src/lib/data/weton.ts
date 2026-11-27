import type { WetonDay, WetonPasaran, WetonProfile, WetonInterpretation } from '@/types';

/**
 * Data etched from the Javanese weton tradition as described in modern
 * references on the Javanese calendar. All readings below are presented as
 * cultural beliefs ("dalam tradisi primbon" / "kepercayaan Jawa"), not as
 * empirical claims. Every record is marked needs-review so an editor can
 * verify the wording against the cited secondary sources.
 */

export const wetonDays: WetonDay[] = [
  {
    id: 0,
    name: 'Minggu',
    javanese: 'Ngahad',
    neptu: 5,
    symbol: 'diam',
    meaning: 'Dalam primbon, Ngahad dilambangkan sebagai keadaan diam; gerak dianggap tertahan sebelum dimulai.',
  },
  {
    id: 1,
    name: 'Senin',
    javanese: 'Sênèn',
    neptu: 4,
    symbol: 'maju',
    meaning: 'Dalam primbon, Sênèn dilambangkan sebagai gerak maju; langkah dipandang sudah mengarah ke depan.',
  },
  {
    id: 2,
    name: 'Selasa',
    javanese: 'Selasa',
    neptu: 3,
    symbol: 'mundur',
    meaning: 'Dalam primbon, Selasa dilambangkan sebagai gerak mundur; langkah dipahami sebagai penarikan diri.',
  },
  {
    id: 3,
    name: 'Rabu',
    javanese: 'Rêbo',
    neptu: 7,
    symbol: 'belok kiri',
    meaning: 'Dalam primbon, Rêbo dilambangkan sebagai belok ke kiri; arah dipandang berpaling dari jalur lurus.',
  },
  {
    id: 4,
    name: 'Kamis',
    javanese: 'Kêmis',
    neptu: 8,
    symbol: 'belok kanan',
    meaning: 'Dalam primbon, Kêmis dilambangkan sebagai belok ke kanan; arah dipandang berpaling ke sisi lain.',
  },
  {
    id: 5,
    name: 'Jumat',
    javanese: 'Jemuwah',
    neptu: 6,
    symbol: 'naik',
    meaning: 'Dalam primbon, Jemuwah dilambangkan sebagai gerak naik; usaha dibayangkan menuju titik lebih tinggi.',
  },
  {
    id: 6,
    name: 'Sabtu',
    javanese: 'Sêtu',
    neptu: 9,
    symbol: 'turun',
    meaning: 'Dalam primbon, Sêtu dilambangkan sebagai gerak turun; usaha dibayangkan kembali ke titik lebih rendah.',
  },
];

/**
 * WetonDay and WetonPasaran do not declare sourceIds in the shared type, but
 * the provenance is kept on the records at runtime through an intersection
 * type before the array is widened to WetonPasaran[].
 */
const pasaranWithSources: Array<WetonPasaran & { sourceIds: string[] }> = [
  {
    id: 0,
    name: 'Legi',
    krama: 'Manis',
    neptu: 5,
    element: 'air',
    color: 'putih',
    direction: 'Timur',
    posture: 'berbalik',
    sourceIds: ['src-karjanto-2020'],
  },
  {
    id: 1,
    name: 'Pahing',
    krama: 'Pahit',
    neptu: 9,
    element: 'api',
    color: 'merah',
    direction: 'Selatan',
    posture: 'menghadap',
    sourceIds: ['src-karjanto-2020'],
  },
  {
    id: 2,
    name: 'Pon',
    krama: 'Petak',
    neptu: 7,
    element: 'air',
    color: 'kuning',
    direction: 'Barat',
    posture: 'tidur',
    sourceIds: ['src-karjanto-2020'],
  },
  {
    id: 3,
    name: 'Wage',
    krama: 'Cemeng',
    neptu: 4,
    element: 'tanah',
    color: 'hitam',
    direction: 'Utara',
    posture: 'duduk',
    sourceIds: ['src-karjanto-2020'],
  },
  {
    id: 4,
    name: 'Kliwon',
    krama: 'Asih',
    neptu: 8,
    element: 'roh',
    color: 'campuran',
    direction: 'tengah',
    posture: 'berdiri',
    sourceIds: ['src-karjanto-2020'],
  },
];

export const wetonPasaran: WetonPasaran[] = pasaranWithSources;

interface DayFlavor {
  essence: string;
  trait: string;
  gesture: string;
  social: string;
  work: string;
  risk: string;
}

interface PasaranFlavor {
  essence: string;
  trait: string;
  wish: string;
  relational: string;
  livelihood: string;
  risk: string;
}

const dayFlavors: DayFlavor[] = [
  {
    essence: 'ketenangan',
    trait: 'tenang',
    gesture: 'berpikir matang sebelum bergerak',
    social: 'pendengar yang sabar',
    work: 'tugas yang menuntut ketelitian dan kejernihan pikiran',
    risk: 'terlalu lama menunda keputusan',
  },
  {
    essence: 'gerak maju',
    trait: 'cepat tanggap',
    gesture: 'melangkah lebih awal saat peluang muncul',
    social: 'teman yang membuka jalan',
    work: 'pekerjaan yang menuntut inisiatif dan kecepatan',
    risk: 'terlalu cepat memutuskan',
  },
  {
    essence: 'kehati-hatian',
    trait: 'berhati-hati',
    gesture: 'menguji langkah sebelum maju',
    social: 'rekan yang mempertimbangkan risiko',
    work: 'tugas yang menuntut pemeriksaan ulang',
    risk: 'curiga berlebihan',
  },
  {
    essence: 'kelincahan berpikir',
    trait: 'lincah',
    gesture: 'mencari arah baru ketika jalan tertutup',
    social: 'percakapan yang mudah mengalir',
    work: 'pekerjaan yang menuntut penyesuaian cepat',
    risk: 'terlalu sering mengubah arah',
  },
  {
    essence: 'keteguhan',
    trait: 'teguh',
    gesture: 'berdiri pada prinsip yang dipilih',
    social: 'teman yang dapat diandalkan',
    work: 'tugas yang menuntut konsistensi jangka panjang',
    risk: 'kaku pada pendirian sendiri',
  },
  {
    essence: 'daya naik',
    trait: 'optimis',
    gesture: 'mengarahkan usaha ke titik yang lebih tinggi',
    social: 'pemberi semangat di lingkungan',
    work: 'pekerjaan yang menuntut target dan capaian',
    risk: 'mengejar target tanpa memberi jeda',
  },
  {
    essence: 'daya turun',
    trait: 'rendah hati',
    gesture: 'menurunkan ego agar dekat dengan banyak orang',
    social: 'rekan yang merendah dan mudah diajak',
    work: 'tugas yang menuntut kerendahan hati dan ketekunan',
    risk: 'merendah sampai meragukan diri sendiri',
  },
];

const pasaranFlavors: PasaranFlavor[] = [
  {
    essence: 'kelembutan rasa',
    trait: 'ramah',
    wish: 'mudah diterima lingkungan',
    relational: 'hubungan yang manis dan saling menjaga',
    livelihood: 'rezeki yang datang lewat kerja sama dan kepercayaan',
    risk: 'terlalu mudah menurut pada orang lain',
  },
  {
    essence: 'ketajaman rasa',
    trait: 'tegas',
    wish: 'berani menetapkan batas',
    relational: 'hubungan yang jujur meski terkadang tajam',
    livelihood: 'rezeki yang datang lewat keberanian mengambil keputusan',
    risk: 'terlalu tajam dalam kata-kata',
  },
  {
    essence: 'keterbukaan',
    trait: 'terbuka',
    wish: 'mudah berbagi dengan sesama',
    relational: 'pertemanan yang luas dan ringan',
    livelihood: 'rezeki yang datang lewat pertukaran ide dan jaringan',
    risk: 'perhatian yang terlalu tersebar',
  },
  {
    essence: 'kesederhanaan',
    trait: 'sederhana',
    wish: 'nyaman dengan apa yang dimiliki',
    relational: 'hubungan yang tenang dan tidak banyak tuntutan',
    livelihood: 'rezeki yang datang lewat kerja tekun dan pengelolaan yang hemat',
    risk: 'terlalu pasif menunggu kesempatan',
  },
  {
    essence: 'kasih sayang',
    trait: 'penyayang',
    wish: 'menghargai orang di sekitar',
    relational: 'ikatan batin yang dalam dan saling merawat',
    livelihood: 'rezeki yang datang lewat kepedulian dan kepercayaan orang',
    risk: 'terlalu dalam mengikat perasaan',
  },
];

interface NeptuBand {
  label: string;
  emphasis: string;
  caution: string;
}

function neptuBand(totalNeptu: number): NeptuBand {
  if (totalNeptu <= 9) {
    return {
      label: 'ringan',
      emphasis: 'kelincahan menyesuaikan diri',
      caution: 'terlalu cepat berpindah pendapat',
    };
  }
  if (totalNeptu <= 12) {
    return {
      label: 'sedang',
      emphasis: 'keseimbangan antara berpikir dan bertindak',
      caution: 'keraguan saat memilih satu jalan',
    };
  }
  if (totalNeptu <= 15) {
    return {
      label: 'berat',
      emphasis: 'ketahanan dan tanggung jawab yang dijalani',
      caution: 'beban yang ditahan terlalu lama',
    };
  }
  return {
    label: 'sangat berat',
    emphasis: 'kedalaman pertimbangan dan keuletan',
    caution: 'kecenderungan memikul semuanya sendiri',
  };
}

const postureNotes: string[] = [
  'menoleh ke belakang sebelum melangkah',
  'menghadap dengan jelas apa yang diinginkan',
  'mengambil istirahat sebelum memutuskan',
  'duduk dan menimbang pilihan dengan sabar',
  'berdiri teguh pada komitmen yang diambil',
];

const careerPostures: string[] = [
  'mau meninjau kembali pekerjaan yang sudah berjalan',
  'berani tampil dan menyampaikan arah kerja',
  'mengambil jeda sebelum memulai proyek baru',
  'mantap menjalani peran yang dipercayakan',
  'konsisten membangun kepercayaan rekan kerja',
];

const socialDirections: string[] = [
  'kedekatan yang dijaga perlahan',
  'hubungan yang dibangun dengan kejelasan',
  'pergaulan yang menyebar ke banyak kalangan',
  'lingkaran kecil yang saling menjaga',
  'ikatan batin yang dirawat bersama',
];

const fortuneDirections: string[] = [
  'dukungan dari pihak yang tidak terduga',
  'dukungan dari orang yang berani dan tegas',
  'dukungan lewat pergaulan yang luas',
  'dukungan lewat kerja yang stabil',
  'dukungan dari orang yang dekat di hati',
];

const partnerRoles: string[] = [
  'pendamping yang mau saling menoleh',
  'pendamping yang berani berbicara jujur',
  'pendamping yang memberi ruang untuk berhenti sejenak',
  'pendamping yang setia mendampingi',
  'pendamping yang berdiri berdampingan',
];

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function buildProfile(day: WetonDay, pasaran: WetonPasaran): WetonProfile {
  const dayFlavor = dayFlavors[day.id];
  const pasaranFlavor = pasaranFlavors[pasaran.id];
  const totalNeptu = day.neptu + pasaran.neptu;
  const band = neptuBand(totalNeptu);
  const label = `${day.name} ${pasaran.name}`;

  return {
    id: `${day.name.toLowerCase()}-${pasaran.name.toLowerCase()}`,
    dayId: day.id,
    pasaranId: pasaran.id,
    totalNeptu,
    title: `Weton ${label}: ${capitalize(dayFlavor.trait)} dan ${capitalize(pasaranFlavor.trait)}`,
    summary:
      `Dalam tradisi primbon, weton ${label} dengan total neptu ${totalNeptu} dipandang sebagai perpaduan ` +
      `${dayFlavor.essence} ${day.name.toLowerCase()} dan ${pasaranFlavor.essence} ${pasaran.name.toLowerCase()}; ` +
      `kepercayaan Jawa mengaitkannya dengan sikap ${dayFlavor.trait} sekaligus ${pasaranFlavor.trait} dalam menjalani hari.`,
    positiveTraits: [
      `Dalam tradisi primbon, weton ${label} dikaitkan dengan sikap ${dayFlavor.trait} saat mengambil keputusan.`,
      `Sifat ${pasaranFlavor.trait} dari ${pasaran.name.toLowerCase()} dipandang melengkapi karakter ${day.name.toLowerCase()}.`,
      `Total neptu ${totalNeptu} (${band.label}) dihubungkan dengan ${band.emphasis}.`,
      `Lambang ${day.symbol} memberi ruang untuk ${dayFlavor.gesture}.`,
      `Unsur ${pasaran.element} dan arah ${pasaran.direction.toLowerCase()} memberi warna pada ${pasaranFlavor.wish}.`,
    ],
    developmentTraits: [
      `Dalam kepercayaan Jawa, weton ${label} perlu menjaga agar ${band.caution} tidak menguasai pilihan.`,
      `Postur ${pasaran.posture} mengingatkan pada pentingnya ${postureNotes[pasaran.id]}.`,
      `Kecenderungan ${dayFlavor.trait} dapat berubah menjadi ${dayFlavor.risk} bila tidak diimbangi.`,
      `Hubungan dengan unsur ${pasaran.element} dipahami sebagai ajakan untuk mengurangi ${pasaranFlavor.risk}.`,
    ],
    lifePotentials: [
      `Weton ${label} dipandang berpeluang pada ${dayFlavor.work}.`,
      `Perpaduan lambang ${day.symbol} dan postur ${pasaran.posture} memberi ruang bagi ${pasaranFlavor.livelihood}.`,
      `Dengan neptu ${totalNeptu}, tradisi primbon menempatkan potensi pada ${band.emphasis}.`,
      `Warna ${pasaran.color} dan arah ${pasaran.direction.toLowerCase()} dipakai sebagai gambaran ${pasaranFlavor.relational}.`,
    ],
    socialRelations: [
      `Dalam pergaulan, weton ${label} diceritakan sebagai ${dayFlavor.social}.`,
      `Krama ${pasaran.krama} memberi kesan ${pasaranFlavor.trait} pada hubungan sosial.`,
      `Kehadiran ${pasaranFlavor.relational} menjadi benang merah interaksi dalam kepercayaan Jawa.`,
      `Arah ${pasaran.direction.toLowerCase()} dipahami sebagai kecenderungan mencari ${socialDirections[pasaran.id]}.`,
    ],
    career: [
      `Untuk weton ${label}, bidang ${dayFlavor.work} dipandang paling selaras.`,
      `Neptu ${totalNeptu} (${band.label}) dihubungkan dengan ${band.emphasis} saat bekerja.`,
      `Karakter ${pasaranFlavor.trait} memberi ruang pada ${pasaranFlavor.livelihood}.`,
      `Postur ${pasaran.posture} mengisyaratkan gaya kerja yang ${careerPostures[pasaran.id]}.`,
    ],
    fortune: [
      `Dalam tradisi primbon, rezeki weton ${label} dikaitkan dengan ${pasaranFlavor.livelihood}.`,
      `Unsur ${pasaran.element} dan warna ${pasaran.color} menjadi lambang pembacaan ${pasaran.name.toLowerCase()}.`,
      `Total neptu ${totalNeptu} dipandang menentukan irama usaha, yaitu ${band.emphasis}.`,
      `Arah ${pasaran.direction.toLowerCase()} memberi petunjuk simbolik tentang ${fortuneDirections[pasaran.id]}.`,
    ],
    partner: [
      `Dalam kepercayaan Jawa, pasangan weton ${label} diharapkan menghargai ${dayFlavor.essence}.`,
      `Sifat ${pasaranFlavor.trait} menjadi pertimbangan dalam mencari keselarasan batin.`,
      `Petungan neptu ${totalNeptu} sering dipakai untuk membaca ${band.emphasis} dalam hubungan.`,
      `Postur ${pasaran.posture} dipahami sebagai gambaran ${partnerRoles[pasaran.id]}.`,
    ],
    challenges: [
      `Tantangan weton ${label} dalam primbon adalah ${band.caution}.`,
      `Sisi ${dayFlavor.trait} perlu dijaga agar tidak berubah menjadi ${dayFlavor.risk}.`,
      `Kecenderungan ${pasaranFlavor.trait} dapat memicu ${pasaranFlavor.risk}.`,
      `Lambang ${day.symbol} mengingatkan pada risiko ${dayFlavor.gesture} yang berlebihan.`,
    ],
    verification: 'needs-review',
    sourceIds: ['src-karjanto-2020', 'src-sonobudoyo'],
    createdAt: '2026-11-27',
    updatedAt: '2026-11-27',
  };
}

export const wetonProfiles: WetonProfile[] = wetonDays.flatMap((day) =>
  wetonPasaran.map((pasaran) => buildProfile(day, pasaran)),
);

export function getWetonProfile(dayId: number, pasaranId: number): WetonProfile | undefined {
  return wetonProfiles.find(
    (profile) => profile.dayId === dayId && profile.pasaranId === pasaranId,
  );
}
