import type { CompatibilityRule } from '@/types';

/**
 * Aturan kecocokan yang benar-benar dihitung aplikasi. Kategori primbon
 * disajikan sebagai tradisi dan hiburan, bukan sebagai fakta ilmiah.
 */
export const compatibilityRules: CompatibilityRule[] = [
  {
    id: 'weton-mod8',
    system: 'weton',
    method: 'Pegat–Pesthi (mod 8)',
    name: 'Pegat–Pesthi',
    formula: 'Jumlah neptu hari dan pasaran kedua pasangan dijumlahkan, lalu dibagi 8. Sisa 1 sampai 7 dipakai apa adanya; sisa 0 dibaca 8.',
    description:
      'Metode primbon jodoh yang mengelompokkan total neptu pasangan menjadi delapan kategori. Delapan kategori ini adalah satu rumus yang sama, bukan tujuh atau delapan rumus terpisah.',
    outcomes: {
      '1': {
        label: 'Pegat',
        meaning: 'Dalam pembacaan tradisional, pegat berarti terputus atau ada jarak; pasangan disarankan merawat komunikasi agar tidak mudah renggang.',
        tone: 'caution',
      },
      '2': {
        label: 'Ratu',
        meaning: 'Kategori yang dalam primbon dipandang membawa kelancaran, kewibawaan, dan dukungan sosial bagi rumah tangga.',
        tone: 'good',
      },
      '3': {
        label: 'Jodoh',
        meaning: 'Kategori yang secara tradisional diartikan sebagai kecocokan dan ikatan yang saling melengkapi.',
        tone: 'good',
      },
      '4': {
        label: 'Topo',
        meaning: 'Topo bermakna berdiam atau menahan diri; pembacaannya menekankan kesabaran dan pendekatan yang tidak terburu-buru.',
        tone: 'neutral',
      },
      '5': {
        label: 'Tinari',
        meaning: 'Tinari secara tradisional dikaitkan dengan cahaya atau terang, sehingga dibaca sebagai kategori yang mendukung kejernihan hubungan.',
        tone: 'good',
      },
      '6': {
        label: 'Padu',
        meaning: 'Padu berarti pertemuan atau campuran; maknanya bergantung pada konteks sehingga dibaca netral, bukan otomatis buruk.',
        tone: 'neutral',
      },
      '7': {
        label: 'Sujanan',
        meaning: 'Sujanan berkaitan dengan kehendak atau permintaan; pembacaan tradisionalnya menekankan musyawarah dan saling mengalah.',
        tone: 'neutral',
      },
      '8': {
        label: 'Pesthi',
        meaning: 'Pesthi berarti tetap atau kokoh; kategori ini dipandang sebagai penutup yang kuat dalam daftar primbon.',
        tone: 'good',
      },
    },
    sourceIds: ['src-intisari-2022', 'src-suara-2025', 'src-detik-2024'],
    notes:
      'Sisa pembagian nol sengaja dinormalisasi menjadi delapan agar kunci hasil selalu 1 sampai 8. Status verified hanya untuk kesesuaian daftar dan arithmetic dengan sumber; makna tetap tradisi.',
    implemented: true,
    verification: 'verified',
  },
  {
    id: 'weton-mod7',
    system: 'weton',
    method: 'Wasesa Segara (mod 7)',
    name: 'Wasesa Segara',
    formula: 'Jumlah neptu kedua pasangan dibagi 7. Sisa 1 sampai 6 dipakai apa adanya; sisa 0 dibaca 7.',
    description:
      'Metode primbon jodoh dengan tujuh kategori berdasarkan sisa pembagian tujuh dari total neptu pasangan.',
    outcomes: {
      '1': {
        label: 'Wasesa Segara',
        meaning: 'Kategori pertama dalam daftar pembagian tujuh, secara tradisional dikaitkan dengan wibawa dan keluasan sikap.',
        tone: 'good',
      },
      '2': {
        label: 'Tunggak Semi',
        meaning: 'Tunggak semi menggambarkan tunas atau pohon muda; maknanya adalah pertumbuhan yang masih memerlukan perawatan.',
        tone: 'neutral',
      },
      '3': {
        label: 'Satriya Wibawa',
        meaning: 'Kategori yang dibaca sebagai sikap ksatria dan berwibawa dalam pembacaan tradisional.',
        tone: 'good',
      },
      '4': {
        label: 'Sumur Sinaba',
        meaning: 'Sumur sinaba menggambarkan sumber air yang tenang; maknanya berkaitan dengan ketenangan dan kejernihan.',
        tone: 'neutral',
      },
      '5': {
        label: 'Satria Wirang',
        meaning: 'Kategori yang karena makna wirangnya sering dibaca sebagai peringatan agar menjaga kehormatan dan perkataan.',
        tone: 'caution',
      },
      '6': {
        label: 'Bumi Kepetak',
        meaning: 'Bumi kepetak menggambarkan bumi yang terbelah; pembacaan tradisionalnya mengingatkan pada perbedaan yang perlu dijembatani.',
        tone: 'caution',
      },
      '7': {
        label: 'Lebu Ketiup Angin',
        meaning: 'Kategori penutup yang menggambarkan debu yang ditiup angin, sehingga dibaca sebagai keadaan yang mudah berubah.',
        tone: 'neutral',
      },
    },
    sourceIds: ['src-primboncom', 'src-detik-2024'],
    notes:
      'Daftar kategori berasal dari sumber primbon populer dan artikel berita; interpretasi antar aliran dapat berbeda. Sisa nol dinormalisasi menjadi tujuh agar kunci hasil selalu 1 sampai 7.',
    implemented: true,
    verification: 'needs-review',
  },
  {
    id: 'chinese-relationships',
    system: 'chinese',
    method: 'San He / Liu He / Clash / Harm',
    name: 'Relasi Shio Tiongkok',
    formula:
      'Hubungan dua shio diperiksa melalui keanggotaan kelompok tiga (san he), pasangan enam (liu he), oposisi dua belas cabang (clash), dan relasi harm; hasilnya berupa kategori relasi, bukan skor numerik.',
    description:
      'Aturan relasi tradisional Tiongkok antar shio berdasarkan posisi dalam siklus dua belas cabang bumi. Hasilnya menunjukkan kedekatan atau ketegangan simbolik, bukan penilaian ilmiah.',
    outcomes: {
      'san-he': {
        label: 'San He (kelompok tiga)',
        meaning: 'Tiga shio yang secara tradisional membentuk kelompok harmonis dan saling mendukung.',
        tone: 'good',
      },
      'liu-he': {
        label: 'Liu He (pasangan enam)',
        meaning: 'Dua shio yang secara tradisional dianggap saling menyatu dan cocok berpasangan.',
        tone: 'good',
      },
      clash: {
        label: 'Clash (berhadapan)',
        meaning: 'Dua shio yang duduk berseberangan dalam siklus cabang, dibaca sebagai relasi yang perlu kehati-hatian.',
        tone: 'caution',
      },
      harm: {
        label: 'Harm (merugikan)',
        meaning: 'Relasi tradisional yang dianggap membawa gesekan atau kerugian bila tidak dijaga.',
        tone: 'caution',
      },
      neutral: {
        label: 'Netral',
        meaning: 'Pasangan tidak masuk dalam relasi khusus yang dirumuskan; aplikasi tidak mengarang skor untuknya.',
        tone: 'neutral',
      },
    },
    sourceIds: ['src-lunar-js', 'src-6tail-api'],
    notes:
      'Pustaka 6tail menyediakan data penanggalan dan gan-zhi, bukan penilaian astrologi. Daftar relasi ini adalah pasangan tradisional dan masih memerlukan sumber independen tambahan; jangan dipakai sebagai keputusan hidup.',
    implemented: true,
    verification: 'needs-review',
  },
  {
    id: 'western-elements',
    system: 'western',
    method: 'Elemen & Modalitas',
    name: 'Elemen & Modalitas Zodiak Barat',
    formula:
      'Api dan Udara dikelompokkan sebagai pasangan yang ramah, Bumi dan Air juga demikian; Api-Bumi serta Udara-Air dibaca sebagai perbedaan gaya. Modalitas Cardinal, Fixed, dan Mutable dicampur untuk melihat kecenderungan menggerakkan, menahan, atau menyesuaikan.',
    description:
      'Pembacaan kecocokan zodiak Barat berdasarkan empat elemen dan tiga modalitas. Hasilnya berupa kategori kualitatif, bukan skor astrologi yang diakui secara ilmiah.',
    outcomes: {
      harmonious: {
        label: 'Selaras',
        meaning: 'Api bertemu Udara atau Bumi bertemu Air; secara tradisional dianggap mudah memahami satu sama lain.',
        tone: 'good',
      },
      balanced: {
        label: 'Seimbang',
        meaning: 'Elemen berbeda yang dapat saling melengkapi, terutama bila modalitasnya tidak sama-sama kaku.',
        tone: 'neutral',
      },
      challenging: {
        label: 'Menantang',
        meaning: 'Perbedaan elemen dan modalitas yang memerlukan komunikasi ekstra dalam pembacaan tradisional.',
        tone: 'caution',
      },
    },
    sourceIds: ['src-britannica-zodiac'],
    notes:
      'Britannica dipakai untuk konvensi zodiak dan sejarahnya, bukan untuk memvalidasi ramalan. Aturan elemen-modalitas ini adalah ringkasan editorial dan masih perlu sumber independen lain.',
    implemented: true,
    verification: 'needs-review',
  },
];

export function getRule(id: string): CompatibilityRule | undefined {
  return compatibilityRules.find((rule) => rule.id === id);
}
