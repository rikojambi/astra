import type { WetonInterpretation } from '@/types';

/**
 * School-specific readings of selected weton combinations. Every text is a
 * paraphrase of cultural belief ("dalam tradisi primbon", "kepercayaan Jawa")
 * and is deliberately marked needs-review. No specific physical manuscript is
 * claimed as the source; the sourceIds point to the secondary references
 * registered elsewhere in the app.
 */

const reviewedAt = '2026-11-27';

export const wetonInterpretations: WetonInterpretation[] = [
  {
    id: 'interp-minggu-legi-karakter-umum',
    wetonId: 'minggu-legi',
    school: 'Primbon Umum',
    domain: 'karakter',
    text:
      'Dalam tradisi primbon, weton Minggu Legi dibaca sebagai perpaduan ketenangan Ngahad dengan kelembutan Legi. Kepercayaan Jawa mengaitkannya dengan sikap sabar dan ramah saat menghadapi orang baru. Bacaan ini dipakai sebagai bahan renungan, bukan sebagai penentu sifat seseorang.',
    verification: 'needs-review',
    sourceIds: ['src-karjanto-2020', 'src-primboncom'],
    createdAt: reviewedAt,
    updatedAt: reviewedAt,
  },
  {
    id: 'interp-senin-pahing-rezeki-petungan',
    wetonId: 'senin-pahing',
    school: 'Petungan Jawa',
    domain: 'rezeki',
    text:
      'Petungan Jawa menjumlahkan neptu Senin dan Pahing menjadi tiga belas, lalu membacanya sebagai beban usaha yang cukup berat. Dalam kepercayaan Jawa, rezeki dikaitkan dengan keberanian mengambil keputusan dan menjaga kata-kata. Angka dan maknanya tetap dipahami sebagai warisan tradisi yang perlu ditelaah lebih lanjut.',
    verification: 'needs-review',
    sourceIds: ['src-karjanto-2020', 'src-sonobudoyo'],
    createdAt: reviewedAt,
    updatedAt: reviewedAt,
  },
  {
    id: 'interp-selasa-pon-jodoh-kraton',
    wetonId: 'selasa-pon',
    school: 'Tradisi Kraton',
    domain: 'jodoh',
    text:
      'Tradisi Kraton membaca weton Selasa Pon lewat perpaduan lambang mundur dan postur tidur Pon. Kepercayaan Jawa memaknainya sebagai pasangan yang saling memberi ruang sebelum mengambil keputusan bersama. Pertimbangan ini dipandang sebagai petunjuk simbolik dalam tradisi, bukan jaminan atas hubungan.',
    verification: 'needs-review',
    sourceIds: ['src-sonobudoyo', 'src-detik-2024'],
    createdAt: reviewedAt,
    updatedAt: reviewedAt,
  },
  {
    id: 'interp-rabu-wage-pekerjaan-umum',
    wetonId: 'rabu-wage',
    school: 'Primbon Umum',
    domain: 'pekerjaan',
    text:
      'Dalam tradisi primbon, Rabu yang berbelok kiri bertemu Wage yang duduk dan sederhana. Kepercayaan Jawa mengaitkan kombinasi ini dengan pekerjaan yang menuntut penyesuaian arah sekaligus ketekunan. Bacaan tersebut lebih tepat dipahami sebagai gambaran kerja yang perlu terus diperiksa ulang.',
    verification: 'needs-review',
    sourceIds: ['src-karjanto-2020', 'src-primboncom'],
    createdAt: reviewedAt,
    updatedAt: reviewedAt,
  },
  {
    id: 'interp-kamis-kliwon-karakter-petungan',
    wetonId: 'kamis-kliwon',
    school: 'Petungan Jawa',
    domain: 'karakter',
    text:
      'Petungan Jawa mencatat total neptu Kamis Kliwon sebesar enam belas, yang dalam tradisi primbon termasuk kelompok berat. Kepercayaan Jawa menyifati weton ini dengan keteguhan dan kedalaman perasaan. Karena beban maknanya besar, pembacaannya kerap disertai pesan agar tidak memikul segalanya sendirian.',
    verification: 'needs-review',
    sourceIds: ['src-karjanto-2020', 'src-sonobudoyo'],
    createdAt: reviewedAt,
    updatedAt: reviewedAt,
  },
  {
    id: 'interp-jumat-legi-rezeki-kraton',
    wetonId: 'jumat-legi',
    school: 'Tradisi Kraton',
    domain: 'rezeki',
    text:
      'Dalam Tradisi Kraton, gerak naik Jemuwah dipasangkan dengan Legi yang berwarna putih, berunsur air, dan berada di arah timur. Kepercayaan Jawa membacanya sebagai rezeki yang tumbuh lewat niat yang jujur dan dukungan lingkungan. Makna ini disampaikan sebagai warisan budaya, bukan sebagai ramalan yang pasti.',
    verification: 'needs-review',
    sourceIds: ['src-sonobudoyo', 'src-detik-2024'],
    createdAt: reviewedAt,
    updatedAt: reviewedAt,
  },
  {
    id: 'interp-sabtu-pahing-jodoh-umum',
    wetonId: 'sabtu-pahing',
    school: 'Primbon Umum',
    domain: 'jodoh',
    text:
      'Dalam tradisi primbon, weton Sabtu Pahing mempertemukan lambang turun dengan krama Pahit yang tegas. Kepercayaan Jawa memandangnya sebagai hubungan yang membutuhkan kejujuran dan kerendahan hati secara bersamaan. Kecocokan yang disebutkan dalam bacaan ini bersifat simbolik dan tetap memerlukan pertimbangan nyata.',
    verification: 'needs-review',
    sourceIds: ['src-primboncom', 'src-karjanto-2020'],
    createdAt: reviewedAt,
    updatedAt: reviewedAt,
  },
  {
    id: 'interp-minggu-pon-pekerjaan-petungan',
    wetonId: 'minggu-pon',
    school: 'Petungan Jawa',
    domain: 'pekerjaan',
    text:
      'Petungan Jawa menjumlahkan neptu Minggu dan Pon menjadi dua belas, lalu menyebutnya sebagai titik seimbang dalam tradisi primbon. Kepercayaan Jawa menghubungkannya dengan pekerjaan yang memerlukan pikiran jernih dan jaringan yang luas. Angka tersebut memberi arah pembacaan, bukan hasil yang dijamin.',
    verification: 'needs-review',
    sourceIds: ['src-karjanto-2020', 'src-sonobudoyo'],
    createdAt: reviewedAt,
    updatedAt: reviewedAt,
  },
  {
    id: 'interp-selasa-kliwon-karakter-kraton',
    wetonId: 'selasa-kliwon',
    school: 'Tradisi Kraton',
    domain: 'karakter',
    text:
      'Tradisi Kraton memandang Selasa Kliwon sebagai pertemuan antara gerak mundur dan postur berdiri yang penuh kasih. Dalam kepercayaan Jawa, weton ini dikaitkan dengan kehati-hatian yang disertai perhatian pada orang lain. Sifat yang digambarkan bukanlah ketentuan, melainkan cara menyampaikan nilai lewat lambang.',
    verification: 'needs-review',
    sourceIds: ['src-sonobudoyo', 'src-detik-2024'],
    createdAt: reviewedAt,
    updatedAt: reviewedAt,
  },
  {
    id: 'interp-rabu-legi-rezeki-umum',
    wetonId: 'rabu-legi',
    school: 'Primbon Umum',
    domain: 'rezeki',
    text:
      'Dalam tradisi primbon, Rêbo yang belok kiri dipadukan dengan Legi yang manis dan berunsur air. Kepercayaan Jawa mengaitkan weton Rabu Legi dengan rezeki yang datang lewat percakapan dan kerja sama. Rezeki di sini dipahami sebagai ungkapan harapan budaya, bukan pernyataan tentang keadaan nyata.',
    verification: 'needs-review',
    sourceIds: ['src-karjanto-2020', 'src-primboncom'],
    createdAt: reviewedAt,
    updatedAt: reviewedAt,
  },
  {
    id: 'interp-kamis-wage-jodoh-petungan',
    wetonId: 'kamis-wage',
    school: 'Petungan Jawa',
    domain: 'jodoh',
    text:
      'Petungan Jawa membaca neptu Kamis Wage yang berjumlah dua belas sebagai pertemuan keteguhan dan kesederhanaan. Dalam tradisi primbon, pasangan yang dibayangkan adalah dua orang yang saling menjaga tanpa banyak tuntutan. Makna jodoh ini hanya salah satu cara kepercayaan Jawa memaknai hubungan.',
    verification: 'needs-review',
    sourceIds: ['src-karjanto-2020', 'src-sonobudoyo'],
    createdAt: reviewedAt,
    updatedAt: reviewedAt,
  },
  {
    id: 'interp-sabtu-kliwon-pekerjaan-kraton',
    wetonId: 'sabtu-kliwon',
    school: 'Tradisi Kraton',
    domain: 'pekerjaan',
    text:
      'Tradisi Kraton menggambarkan Sabtu Kliwon sebagai daya turun yang bertemu postur berdiri dan warna campuran. Kepercayaan Jawa membacanya sebagai pekerjaan yang dijalani dengan rendah hati namun tetap konsisten. Pembacaan ini berfungsi sebagai refleksi budaya atas cara bekerja, bukan ukuran kemampuan seseorang.',
    verification: 'needs-review',
    sourceIds: ['src-sonobudoyo', 'src-detik-2024'],
    createdAt: reviewedAt,
    updatedAt: reviewedAt,
  },
];
