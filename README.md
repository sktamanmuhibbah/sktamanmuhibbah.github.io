# Portal Rasmi SK Taman Muhibbah

Projek React + Vite untuk portal sekolah SK Taman Muhibbah, Senai, Johor.

**Kod sekolah:** JBA8028  
**Alamat:** Jalan Jambu Air Saleng, Taman Muhibbah, 81400 Senai, Johor  
**Telefon:** 07-6572851  
**E-mel:** sekolah-3772-cm2@moe-dl.edu.my  
**Slogan:** Berusaha, Berjaya, Berbakti

## Keperluan komputer

- Node.js versi 18 atau lebih baharu (disyorkan versi LTS)
- npm (dipasang bersama Node.js)
- Visual Studio Code

## Cara buka dalam Visual Studio Code

1. Muat turun fail ZIP dan extract.
2. Dalam VS Code, pilih **File → Open Folder**.
3. Pilih folder `sk-taman-muhibbah` yang telah diextract.
4. Pilih **Terminal → New Terminal**.
5. Jalankan arahan berikut satu demi satu:

```bash
npm install
npm run dev
```

6. Buka alamat yang dipaparkan dalam terminal, lazimnya `http://localhost:5173`.

Untuk hentikan server, kembali ke terminal dan tekan `Ctrl + C`.

## Semak build

Selepas pemasangan berjaya, jalankan:

```bash
npm run build
```

Fail untuk penerbitan akan dijana dalam folder `dist/`. Untuk melihat versi build secara setempat:

```bash
npm run preview
```

## Struktur projek

```text
sk-taman-muhibbah/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── Hero.jsx
│   │   ├── About.jsx
│   │   ├── Stats.jsx
│   │   ├── News.jsx
│   │   ├── Activities.jsx
│   │   ├── Gallery.jsx
│   │   ├── SchoolCalendar.jsx
│   │   ├── Contact.jsx
│   │   └── Footer.jsx
│   ├── data/
│   │   └── sampleData.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## Fail yang biasa dikemaskini

- `src/data/sampleData.js` — maklumat sekolah, pentadbir, statistik, berita, aktiviti, galeri dan takwim.
- `src/components/` — susun atur dan fungsi setiap bahagian portal.
- `src/index.css` — gaya global dan komponen CSS.
- `tailwind.config.js` — warna dan konfigurasi Tailwind CSS.

## Versi 2 (panel admin)

Ikut **PANDUAN.md** untuk setup Supabase, login dan panel admin (`/#/admin`). Skema database: `supabase/setup.sql`. Dokumen perancangan: folder `docs/`.

## Penting sebelum diterbitkan

Kandungan berita, aktiviti, takwim, statistik dan gambar dalam projek ini ialah **data contoh / placeholder**, bukan pengesahan maklumat rasmi sekolah. Sila gantikan dengan maklumat yang telah disahkan oleh pihak sekolah.

Nama pentadbir telah diletakkan sebagai placeholder. Jangan masukkan maklumat peribadi murid. Borang hubungan pada versi ini hanya demonstrasi di bahagian hadapan; ia belum menghantar mesej ke e-mel atau pangkalan data. Integrasi Supabase juga belum diaktifkan.

## Teknologi

- React 18
- Vite
- Tailwind CSS 3
- Lucide React

## Troubleshooting

Jika arahan `npm` tidak dikenali, pasang Node.js LTS dan buka semula VS Code.

Jika pemasangan dependencies terganggu, pastikan komputer mempunyai sambungan internet kemudian cuba:

```bash
npm install
```

Jika port 5173 sedang digunakan, Vite akan mencadangkan port lain. Gunakan alamat yang dipaparkan dalam terminal.
