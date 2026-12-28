// ============================================================
// LAWATAN 3D DI BANNER (drone ke model 3D)
// Nama tempat umum sahaja; pelan terperinci sekolah tidak dipaparkan kepada awam.
//
// Koordinat ikut model 3D selepas diskalakan kepada lebar 2 unit:
//   x: barat (-) ke timur (+),  z: utara (-) ke selatan (+),  y: tinggi
// cam: az = sudut keliling (0 = dari selatan), el = sudut tinggi, dalam darjah
//      w  = lebar kawasan yang mesti kelihatan
// labels: label kedua digantung lebih tinggi di telefon supaya tidak bertindih
// ============================================================

// Video drone (public/video/hero.mp4) terbang mendekati sekolah. Jadual ini mencatat
// tempat bangunan dalam bingkai video supaya model 3D bermula pada kedudukan yang sama.
// [saat, x, y, lebar (pecahan bingkai), sudut tinggi kamera]
const LALUAN = [
  [0, 0.505, 0.44, 0.27, 18],
  [2.5, 0.515, 0.46, 0.31, 20],
  [5, 0.515, 0.48, 0.37, 23],
  [7.5, 0.515, 0.49, 0.445, 28],
  [10, 0.52, 0.48, 0.545, 33],
  [12.5, 0.525, 0.48, 0.675, 38],
  [15, 0.53, 0.5, 0.78, 43],
  [17, 0.525, 0.5, 0.91, 47],
  [19.2, 0.52, 0.5, 1.05, 50],
];

export function laluanDrone(saat) {
  const i = Math.max(1, LALUAN.findIndex((r) => r[0] >= saat));
  const a = LALUAN[i - 1];
  const b = LALUAN[i];
  const t = Math.min(1, Math.max(0, (saat - a[0]) / (b[0] - a[0])));
  const [x, y, w, el] = [1, 2, 3, 4].map((k) => a[k] + (b[k] - a[k]) * t);
  return { x, y, w, el };
}

// az dan titik tengah semasa video bertukar kepada model
export const turMula = { az: -27, at: [0, 0.03, 0.03] };

export const tur = [
  {
    title: 'Blok hadapan',
    text: 'Pejabat, bilik guru, makmal sains dan bengkel RBT berada di blok yang menghadap jalan.',
    cam: { az: -30, el: 27, w: 0.86, at: [-0.02, 0.03, 0.18] },
    labels: [
      ['Bilik Kaunseling', -0.2, 0.09, 0.23],
      ['Bilik Guru', 0.02, 0.08, 0.23],
      ['Pejabat', 0.22, 0.08, 0.23],
    ],
  },
  {
    title: 'Dataran sekolah',
    text: 'Tapak perhimpunan di tengah sekolah, dikelilingi empat blok yang bercantum.',
    cam: { az: -6, el: 56, w: 0.8, at: [0, 0, 0.03] },
    labels: [
      ['Tapak perhimpunan', -0.02, -0.06, 0.09],
      ['Pentas', 0, -0.03, -0.04],
      ['Taman Sains', 0.24, -0.05, 0.06],
    ],
  },
  {
    title: 'Blok kelas',
    text: 'Blok tiga tingkat ini menempatkan kelas Tahun 1 hingga 5, Dewan dan Bilik Muzik.',
    cam: { az: 14, el: 34, w: 0.86, at: [0, 0.05, -0.12] },
    labels: [
      ['Bilik Muzik', -0.24, 0.13, -0.18],
      ['Kelas Tahun 1 hingga 5', 0.02, 0.13, -0.18],
      ['Pemulihan', 0.26, 0.13, -0.18],
    ],
  },
  {
    title: 'Blok timur',
    text: 'Pusat sumber, makmal komputer dan kelas Tahun 6, bersebelahan padang.',
    cam: { az: 58, el: 32, w: 0.84, at: [0.36, 0.02, 0.06] },
    labels: [
      ['Makmal Komputer', 0.36, 0.1, 0.22],
      ['Pusat Sumber', 0.36, 0.1, 0.06],
      ['Padang', 0.62, -0.07, 0.12],
    ],
  },
  {
    title: 'Kantin dan gelanggang',
    text: 'Kawasan rehat dan sukan murid di belakang blok kelas.',
    cam: { az: 148, el: 36, w: 1.1, at: [0.3, 0, -0.36] },
    labels: [
      ['Kantin', 0.02, 0.05, -0.42],
      ['Taman permainan', 0.52, -0.05, -0.2],
      ['Gelanggang', 0.47, -0.05, -0.38],
    ],
  },
];

// Nama tempat untuk model di page Kenali SKTM. Bila ruang sempit, nama di atas
// senarai ini didahulukan; yang lain muncul apabila model dizum.
const UTAMA = ['Pejabat', 'Kantin', 'Kelas Tahun 1 hingga 5', 'Pusat Sumber', 'Tapak perhimpunan', 'Padang', 'Gelanggang', 'Makmal Komputer', 'Bilik Guru'];
const giliran = ([nama]) => (UTAMA.includes(nama) ? UTAMA.indexOf(nama) : UTAMA.length);
export const namaTempat = tur.flatMap((s) => s.labels).sort((a, b) => giliran(a) - giliran(b));

// Kotak anggaran setiap bangunan [x1, y1, z1, x2, y2, z2]: nama tempat yang terlindung
// di belakang bangunan disembunyikan sehingga model dipusing
export const bangunan = [
  [-0.43, -0.08, -0.24, 0.43, 0.09, -0.11], // blok kelas
  [-0.43, -0.08, 0.16, 0.43, 0.05, 0.29], // blok hadapan
  [-0.43, -0.08, -0.24, -0.31, 0.04, 0.29], // blok barat
  [0.3, -0.08, -0.24, 0.43, 0.07, 0.29], // blok timur
  [-0.12, -0.08, -0.51, 0.15, 0, -0.28], // kantin
];
