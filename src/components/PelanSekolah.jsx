import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { petaSekolah } from '../data/sekolah';

/*
  Pelan lokasi kelas, dilukis semula daripada pelan rasmi sekolah tahun 2026.
  Ruang: [label, x, y, lebar, tinggi, kategori, menegak]
  Guna "|" dalam label untuk baris baharu.
*/
const YEAR = 2026;
const X = [501, 628, 747, 859, 985, 1100, 1217];
const ROWS = [
  ['5IK', '5IN', '5IS', '5IU', '4IS', '4IN'],
  ['2IS', '2IU', '3IK', '3IN', '3IS', '4IK'],
  ['2IN', '2IK', '1IS', '1IN', '1IK', 'Pemulihan'],
];
const ROOMS = [
  ['Pra B', 228, 328, 101, 278, 'kelas'],
  ['Tempat letak kereta|pentadbir, guru|dan staf', 368, 326, 239, 168, 'luar'],
  ['Kantin', 636, 326, 434, 170, 'murid'],
  ['Gelanggang', 1100, 328, 265, 168, 'murid'],
  ['Padang', 1397, 328, 240, 840, 'padang'],
  ...ROWS.flatMap((r, j) => r.map((n, i) => [n, X[i], 520 + j * 49, X[i + 1] - X[i], 49, 'kelas'])),
  ['Galeri', 1217, 520, 116, 49, 'belajar'],
  ['Taman|permainan|Pra A', 1228, 580, 120, 83, 'murid'],
  ['Bilik Muzik', 501, 667, 127, 50, 'belajar'],
  ['Bilik Konti', 628, 667, 122, 50, 'belajar'],
  ['Dewan', 750, 667, 350, 50, 'murid'],
  ['Pra A', 1100, 667, 117, 50, 'kelas'],
  ['', 547, 719, 81, 50, 'tangga'],
  ['', 1017, 719, 82, 50, 'tangga'],
  ['Tapak perhimpunan', 549, 785, 521, 208, 'murid'],
  ['Taman|Sains', 1078, 785, 120, 208, 'belajar'],
  ['PPKI', 368, 695, 44, 468, 'kelas', 1],
  ['SPBT', 412, 695, 39, 235, 'urus', 1],
  ['Surau', 412, 930, 39, 233, 'murid', 1],
  ['TNB', 451, 695, 39, 173, 'urus', 1],
  ['Stor', 451, 868, 39, 148, 'urus', 1],
  ['Koperasi', 451, 1016, 39, 147, 'murid', 1],
  ['', 492, 1016, 57, 147, 'tangga'],
  ['Salle Réunion', 549, 1016, 150, 49, 'urus'],
  ['Bengkel RBT', 699, 1016, 152, 49, 'belajar'],
  ['Makmal Sains 2', 851, 1016, 149, 49, 'belajar'],
  ['Makmal Sains 1', 1000, 1016, 157, 49, 'belajar'],
  ['Bilik Kaunseling', 549, 1065, 150, 49, 'murid'],
  ['Bilik Kesihatan', 699, 1065, 152, 49, 'murid'],
  ['Bilik Gerakan', 851, 1065, 149, 49, 'urus'],
  ['Pejabat', 1000, 1065, 157, 49, 'urus'],
  ['Bilik Peperiksaan', 549, 1114, 302, 49, 'urus'],
  ['Bilik Guru', 851, 1114, 306, 49, 'urus'],
  ['', 1157, 1016, 60, 147, 'tangga'],
  ['Bilik PJK', 1217, 675, 40, 212, 'belajar', 1],
  ['Tandas', 1217, 887, 40, 106, 'murid', 1],
  ['Stor Sukan', 1217, 993, 40, 170, 'urus', 1],
  ['Stor', 1257, 675, 40, 124, 'urus', 1],
  ['Pusat Akses', 1257, 799, 40, 194, 'belajar', 1],
  ['Makmal Komputer', 1257, 993, 40, 170, 'belajar', 1],
  ['APD', 1297, 675, 40, 124, 'belajar', 1],
  ['PSS', 1297, 799, 40, 247, 'belajar', 1],
  ['BBM', 1297, 1046, 40, 117, 'belajar', 1],
  ['4IU', 1337, 675, 40, 124, 'kelas', 1],
  ['6IS', 1337, 799, 40, 132, 'kelas', 1],
  ['6IN', 1337, 931, 40, 115, 'kelas', 1],
  ['6IK', 1337, 1046, 40, 117, 'kelas', 1],
  ['Tempat letak kereta|guru dan tetamu', 231, 849, 99, 312, 'luar', 1],
  ['Pagar utama', 451, 1188, 150, 50, 'pagar'],
  ['Pondok|pengawal', 601, 1188, 130, 50, 'pagar'],
  ['Pagar A (hentian bas)', 1035, 1188, 206, 50, 'pagar'],
];

const CATS = {
  kelas: { label: 'Kelas', fill: '#4C1D95', text: '#FFFFFF' },
  belajar: { label: 'Makmal, bengkel dan bilik khas', fill: '#CDB9F0', text: '#1C0A3A' },
  murid: { label: 'Kemudahan murid', fill: '#EBD58A', text: '#1C0A3A' },
  urus: { label: 'Pejabat dan pengurusan', fill: '#D9D7E0', text: '#1F1A2E' },
};
const OTHER = {
  luar: { fill: '#FFFFFF', text: '#1F1A2E', stroke: '#C9C5D6' },
  padang: { fill: '#CFE5C0', text: '#24451A' },
  pagar: { fill: '#C9A227', text: '#1C0A3A' },
  tangga: { fill: 'url(#pelan-tangga)', text: '#1F1A2E' },
};

const SINGKATAN = [
  ['APD', 'Alat Pandang Dengar'],
  ['BBM', 'Bahan Bantu Mengajar'],
  ['PJK', 'Pendidikan Jasmani dan Kesihatan'],
  ['PPKI', 'Program Pendidikan Khas Integrasi'],
  ['PSS', 'Pusat Sumber Sekolah'],
  ['SPBT', 'Skim Pinjaman Buku Teks'],
];

function Room({ room, dim }) {
  const [label, x, y, w, h, cat, vertical] = room;
  const c = CATS[cat] || OTHER[cat];
  const cx = x + w / 2;
  const cy = y + h / 2;
  const lines = label.split('|');
  const big = w > 200 && h > 100;
  return (
    <g style={{ opacity: dim ? 0.18 : 1, transition: 'opacity .3s' }}>
      <rect x={x + 1.5} y={y + 1.5} width={w - 3} height={h - 3} rx="5" fill={c.fill} stroke={c.stroke} />
      {label && (
        <text
          fill={c.text}
          fontSize={big ? 22 : 17}
          fontWeight="600"
          textAnchor="middle"
          dominantBaseline="central"
          transform={vertical ? `rotate(90 ${cx} ${cy})` : undefined}
        >
          {lines.map((l, i) => (
            <tspan key={l} x={cx} y={cy + (i - (lines.length - 1) / 2) * (big ? 28 : 21)}>{l}</tspan>
          ))}
        </text>
      )}
    </g>
  );
}

const PelanSekolah = () => {
  const [cat, setCat] = useState(null);

  return (
    <section id="pelan" className="bg-lavender">
      <div className="container-x py-16 md:py-24">
        <div className="md:flex md:items-end md:justify-between md:gap-10">
          <div>
            <h2 className="section-title">Pelan lokasi sekolah</h2>
            <p className="mt-3 max-w-2xl text-muted">
              Kedudukan kelas dan kemudahan bagi tahun {YEAR}. Pilih kategori untuk menyerlahkannya pada pelan.
            </p>
          </div>
          <a href={petaSekolah} target="_blank" rel="noopener noreferrer" className="btn-royal mt-5 shrink-0 md:mt-0">
            <MapPin size={18} /> Buka di Google Maps
          </a>
        </div>

        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Kategori pada pelan">
          {Object.entries(CATS).map(([k, c]) => (
            <button
              key={k}
              type="button"
              aria-pressed={cat === k}
              onClick={() => setCat(cat === k ? null : k)}
              className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-4 text-sm font-medium transition-colors duration-300 ${
                cat === k ? 'border-royal bg-royal text-white' : 'border-line bg-white text-ink hover:border-royal'
              }`}
            >
              <span aria-hidden="true" className="h-3.5 w-3.5 rounded-[4px] ring-1 ring-white" style={{ background: c.fill }} />
              {c.label}
            </button>
          ))}
        </div>

        <p className="mt-5 text-sm text-muted md:hidden">Leret ke kiri atau kanan untuk melihat keseluruhan pelan.</p>
        <div
          className="mt-3 overflow-x-auto rounded-[20px] bg-white p-3 shadow-soft md:mt-6 md:p-6"
          tabIndex={0}
          role="region"
          aria-label={`Pelan lokasi kelas SK Taman Muhibbah ${YEAR}`}
          data-lenis-prevent-touch
        >
          <svg viewBox="222 320 1421 924" className="block h-auto w-full min-w-[980px]" fontFamily="'Inter Variable', system-ui, sans-serif">
            <title>{`Pelan lokasi kelas SK Taman Muhibbah ${YEAR}`}</title>
            <defs>
              <pattern id="pelan-tangga" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
                <rect width="8" height="8" fill="#F6F6F8" />
                <rect width="2.5" height="8" fill="#8B86A0" />
              </pattern>
            </defs>
            <rect x="224" y="1188" width="1413" height="50" rx="5" fill="#E5E3EA" />
            {ROOMS.map((r, i) => (
              <Room key={i} room={r} dim={cat && (r[5] === 'padang' ? 'murid' : r[5]) !== cat} />
            ))}
          </svg>
        </div>

        <dl className="mt-6 grid gap-x-8 gap-y-1.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {SINGKATAN.map(([k, v]) => (
            <div key={k} className="flex gap-2">
              <dt className="w-12 shrink-0 font-semibold text-ink">{k}</dt>
              <dd className="text-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default PelanSekolah;
