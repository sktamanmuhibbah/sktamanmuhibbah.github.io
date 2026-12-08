# DBD: Portal SK Taman Muhibbah — Fasa 2 (F-10)

## 1. Overview
Arah reka bentuk: bersih, terang, formal tapi mesra. Lebih banyak ruang putih dan gambar sebenar sekolah, kurang gradient dan animasi. Ungu dikekalkan sebagai warna identiti tapi dipakai sebagai aksen, bukan latar penuh skrin. Panel admin pula ringkas dan fungsional (latar kelabu cair, kad putih).

Apa yang membuatkan versi sekarang nampak "template":
- Hero gradient ungu penuh skrin + bulatan blur beranimasi.
- Logo kotak "SK" teks, bukan logo rasmi.
- Gambar stok picsum dan avatar pravatar.
- Setiap kad ada hover scale + shadow besar; terlalu banyak efek serentak.
- Font Inter dengan berat 900 di banyak tempat.

## 2. Brand Identity
- Nama: SK Taman Muhibbah, Senai. Slogan: "Berusaha, Berjaya, Berbakti".
- Logo: guna logo rasmi sekolah (SVG/PNG lutsinar). Jika belum ada, sementara guna lencana bulat dengan inisial "SKTM" dalam warna primary.
- Nada: formal, Bahasa Melayu baku untuk teks awam.
- Pengguna: ibu bapa di telefon (majoriti), pegawai PPD di desktop, guru admin di telefon.

## 3. Color Palette (cadangan, sahkan dengan warna logo)
| Peranan | Nama | Hex | Guna untuk |
|---------|------|-----|-----------|
| Primary | Ungu Muhibbah | #4C1D95 | Header aktif, butang utama, tajuk seksyen, link |
| Primary hover | Ungu Gelap | #3B1574 | Hover butang |
| Primary tint | Ungu Cair | #F3EEFC | Latar seksyen selang-seli, badge kategori |
| Accent | Emas | #D97706 | Garis bawah tajuk, ikon, tarikh, CTA kedua. Bukan untuk teks kecil atas putih |
| Background | Putih | #FFFFFF | Latar utama |
| Surface | Kelabu Cair | #F8F7FA | Latar panel admin, kad alternatif |
| Border | Kelabu | #E5E3EA | Garis kad, input |
| Text | Hitam Lembut | #1F1A2E | Teks utama |
| Text muted | Kelabu Gelap | #5B5670 | Teks sekunder, caption |
| Success | Hijau | #15803D | Status Terbit, toast berjaya |
| Warning | Amber | #B45309 | Status Draf |
| Danger | Merah | #B91C1C | Padam, ralat |

Kontras: #1F1A2E dan #4C1D95 atas putih melepasi 4.5:1. Teks putih atas #4C1D95 melepasi 4.5:1. Emas #D97706 atas putih hanya untuk ikon/teks besar (≥ 18px bold).

Tailwind: ganti `royal.purple`/`royal.gold` dalam `tailwind.config.js` dengan token `primary`, `accent`, `surface`, `ink` dsb ikut jadual.

## 4. Typography
- Tajuk: **Plus Jakarta Sans** (600, 700) — Google Fonts.
- Body: **Inter** (400, 500) — sedia ada.
- Skala (mobile → desktop): H1 32→48px, H2 26→36px, H3 20→24px, body 16px, caption 14px. Line-height body 1.6.
- Muat hanya berat yang dipakai (jimat saiz). Buang berat 300, 800, 900.

## 5. Spacing & Layout
- Skala jarak 4/8/12/16/24/32/48/64/96px.
- Lebar kandungan maksimum 1200px; teks artikel maksimum 720px.
- Padding seksyen: 64px mobile, 96px desktop.
- Breakpoint Tailwind default: sm 640, md 768, lg 1024, xl 1280.
- Hero: tinggi 70vh (bukan 100vh), gambar sekolah sebenar dengan overlay gelap 50% supaya teks putih boleh dibaca.

## 6. UI Components
| Komponen | Spesifikasi |
|----------|-------------|
| Butang primary | Latar #4C1D95, teks putih, radius 10px, padding 12×20, tinggi min 44px (sasaran sentuh) |
| Butang secondary | Border #4C1D95, teks #4C1D95, latar putih |
| Butang danger | Latar #B91C1C, teks putih; hanya dalam dialog pengesahan |
| Disabled | Opacity 50%, cursor not-allowed |
| Input & borang | Label di atas (14px, 500), input radius 8px, border #E5E3EA, focus ring 2px #4C1D95. Ralat: teks merah 13px di bawah input |
| Upload gambar | Kawasan drop bertitik, pratonton gambar, progress bar, butang buang |
| Kad berita/aktiviti | Gambar nisbah 16:9 di atas, badge kategori, tarikh DD/MM/YYYY, tajuk 2 baris max, radius 12px, shadow-sm, hover: shadow-md sahaja |
| Jadual admin | Header surface, baris 56px, carian di atas, pagination 20 rekod; bertukar jadi kad di mobile |
| Badge status | Pil kecil: Terbit (hijau), Draf (amber) |
| Modal / dialog | Lebar 480px, latar overlay 40% hitam, tutup dengan Esc |
| Toast | Kanan atas desktop, atas tengah mobile, hilang selepas 4s |
| Navigasi awam | Header putih sticky dengan shadow bila skrol, logo kiri, menu kanan, hamburger di mobile |
| Navigasi admin | Sidebar 240px putih (desktop); bottom nav (mobile) |
| Kad Facebook (F-09) | Bekas putih radius 12px, lebar max 500px, di sebelah teks "Ikuti kami di Facebook" + butang; fallback kad dengan ikon FB dan butang link |

Animasi: hanya fade-in ringkas semasa skrol (200ms) dan transisi warna butang. Buang `animate-pulse` pada hero. Hormat `prefers-reduced-motion`.

## 7. Ikon & Imej
- Ikon: lucide-react, saiz 20/24px, stroke 1.75.
- Imej: gambar sebenar sekolah sahaja. Nisbah konsisten (16:9 kad, 4:3 galeri, 1:1 pentadbir). Format WebP/JPEG dikompres ≤ 300KB. `loading="lazy"` kecuali hero.
- Gambar pentadbir: latar seragam (cadangan: ambil gambar di depan dinding yang sama).
- Alt text wajib untuk setiap gambar (field `alt` dalam BSD).

## 8. Rujukan
- Kod sedia ada (`tailwind.config.js`, `Hero.jsx`) — warna ungu/emas diambil dari situ.
- Rujukan gaya: laman sekolah antarabangsa yang bersih (hero gambar, kad putih, banyak ruang). Tiada rujukan khusus diberi oleh user; tandakan sebagai cadangan.
