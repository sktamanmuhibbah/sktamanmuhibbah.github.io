# IPD: Portal SK Taman Muhibbah — Fasa 2

## 1. Overview
Bina atas repo sedia ada, fasa demi fasa. Mula dengan database dan login (asas keselamatan), kemudian panel admin, kemudian sambung laman awam ke data, dan akhir sekali redesign + Facebook. Setiap fasa di-push ke `main` dan boleh diuji di URL live.

## 2. Goals
Siap = Editor boleh login dan urus semua kandungan dari telefon, laman awam baca dari Supabase dengan fallback, rupa baharu ikut DBD, feed FB berfungsi, dan semua ujian seksyen 6 lulus.

## 3. Prasyarat
| Item | Siapa |
|------|-------|
| Akses admin Supabase project `kmrqmpxdaahrsdomwxwt` | Cikgu Fikri |
| Repo GitHub + VS Code + Node 18+ (sedia ada) | Cikgu Fikri |
| Logo rasmi sekolah (SVG/PNG) | Pentadbiran sekolah |
| 10–20 gambar sebenar sekolah (bangunan, aktiviti) dengan kebenaran | Guru media |
| Senarai email guru Editor | Guru Besar |
| Sahkan URL page Facebook rasmi | Cikgu Fikri |

## 4. Fasa Pelaksanaan
| Fasa | Kerja | Feature | Hasil yang boleh diuji | Anggaran |
|------|-------|---------|------------------------|----------|
| 0 | Semak RLS `site_content`, run `supabase/setup.sql`, matikan sign-up, set URL redirect, jemput akaun Super Admin | F-01, F-07 | Table + bucket wujud, Stats masih berfungsi | 1–2 jam |
| 1 | Routing HashRouter, S-03 Login, S-04 Reset, RequireAuth, layout admin, S-05 Dashboard | F-01 | Login/logout berfungsi; `/#/admin` tanpa login → login | 3–4 jam |
| 2 | Komponen CRUD generik + upload gambar; S-06 Berita, S-07 Aktiviti | F-02, F-03 | Tambah berita bergambar dari telefon | 4–6 jam |
| 3 | S-08 Galeri, S-09 Takwim | F-04, F-05 | Upload 5 gambar sekaligus, susun | 3–4 jam |
| 4 | S-10 Profil (Maklumat, Visi Misi, Pentadbir, Statistik) | F-06, F-07 | Tukar telefon → berubah di Header/Footer | 3 jam |
| 5 | Sambung S-01 ke Supabase (hook `useContent`), fallback, S-02 Butiran Berita | F-08, F-02 | Semua seksyen ikut DB; Supabase off → fallback | 3–4 jam |
| 6 | Redesign ikut DBD: token Tailwind, font, Header, Hero, kad, buang gambar stok | F-10 | Lighthouse mobile ≥ 85 | 4–6 jam |
| 7 | Seksyen Facebook + fallback | F-09 | Feed muncul desktop & mobile | 1 jam |
| 8 | Borang hubungi ke DB, S-11 Peti Mesej, S-12 Pengguna | F-11, F-12 | Mesej masuk dan boleh dibaca R-01 | 3 jam |
| 9 | Ujian penuh, betulkan bug, kemas README, latihan guru | semua | Sistem live dan diserah | 2–3 jam |

## 5. Senarai Task Terperinci

### Fasa 0 — Setup
- [ ] 0.1 Dalam Supabase → Table Editor → `site_content`, semak "RLS enabled". Jika tidak, jangan buka umum lagi sehingga 0.2 siap.
- [ ] 0.2 Tulis `supabase/setup.sql` ikut BSD seksyen 3–6 (idempotent). Run dalam SQL Editor.
- [ ] 0.3 Authentication → Sign In / Providers: matikan "Allow new users to sign up".
- [ ] 0.4 Authentication → URL Configuration: Site URL `https://cikgufikri23.github.io/sk-taman-muhibbah/`, tambah Redirect URL yang sama + `http://localhost:5173`.
- [ ] 0.5 Invite akaun Cikgu Fikri, set `role = 'super_admin'`.
- [ ] 0.6 Tukar `.env.example` kepada nilai placeholder; cipta `.env` tempatan (sudah dalam `.gitignore`, semak).

### Fasa 1 — Login (F-01)
- [ ] 1.1 `npm i react-router-dom`. Bungkus app dengan `HashRouter`; `/` = laman awam sedia ada.
- [ ] 1.2 `src/admin/AuthProvider.jsx`: dengar `onAuthStateChange`, ambil `profiles` (role, is_active).
- [ ] 1.3 Bina S-03 Login dan S-04 Reset ikut AFD dan DBD. Mesej ralat BM.
- [ ] 1.4 `RequireAuth` + `RequireRole('super_admin')`. Akaun `is_active=false` → logout + mesej.
- [ ] 1.5 Layout admin (sidebar desktop, bottom nav mobile) + S-05 Dashboard dengan kiraan rekod.
- [ ] 1.6 Footer: tambah link kecil "Log Masuk Staf" ke `#/admin/login`.

### Fasa 2 — Berita & Aktiviti (F-02, F-03)
- [ ] 2.1 `src/admin/lib/upload.js`: compress (`browser-image-compression`, 1600px, WebP), upload ke `media/{folder}/{yyyy}/{uuid}.webp`, pulangkan `url` + `path`.
- [ ] 2.2 Komponen generik: `DataList` (carian, pagination, kad di mobile), `FormField`, `ImageUpload`, `ConfirmDialog`, `Toast`.
- [ ] 2.3 S-06 Urus Berita: semua field `news`, jana `slug` unik, status Draf/Terbit, pinned.
- [ ] 2.4 S-07 Urus Aktiviti.
- [ ] 2.5 Padam rekod → padam fail Storage juga.

### Fasa 3 — Galeri & Takwim (F-04, F-05)
- [ ] 3.1 S-08: upload berbilang, grid, edit tajuk/kategori/alt, butang naik/turun `sort_order`.
- [ ] 3.2 S-09: senarai ikut bulan, borang dengan `start_date`/`end_date`, validasi tarikh.

### Fasa 4 — Profil (F-06, F-07)
- [ ] 4.1 S-10 tab Maklumat Sekolah → `site_content` slug `profil` (termasuk upload logo & hero).
- [ ] 4.2 Tab Visi & Misi → slug `visi_misi` (senarai boleh tambah/buang baris).
- [ ] 4.3 Tab Pentadbir → CRUD `staff` dengan gambar 1:1.
- [ ] 4.4 Tab Statistik → slug `statistik`, kekal format `{murid, guru, kelas, tahun}`.

### Fasa 5 — Laman awam dinamik (F-08)
- [ ] 5.1 `src/hooks/useContent.js`: fetch dengan timeout 5s; jika ralat/kosong pulangkan data `sampleData.js`.
- [ ] 5.2 Tukar import `sampleData` dalam Header, Hero, About, News, Activities, Gallery, SchoolCalendar, Contact, Footer kepada hook.
- [ ] 5.3 S-02 `/#/berita/:slug`. Render Markdown dengan `react-markdown` (tiada raw HTML).
- [ ] 5.4 Sembunyikan seksyen tanpa data published.

### Fasa 6 — Redesign (F-10)
- [ ] 6.1 Kemas `tailwind.config.js` dengan token warna DBD seksyen 3; tambah Plus Jakarta Sans dalam `index.html`.
- [ ] 6.2 Header putih sticky + logo sebenar; Hero 70vh dengan `hero_image_url` + overlay; buang bulatan animasi.
- [ ] 6.3 Seragamkan kad (radius 12, shadow-sm, nisbah gambar 16:9), hover shadow sahaja.
- [ ] 6.4 Buang semua URL picsum/pravatar; letak gambar fallback dalam `public/img/`.
- [ ] 6.5 Tambah `prefers-reduced-motion`, alt text, focus ring. Jalankan Lighthouse mobile.

### Fasa 7 — Facebook (F-09)
- [ ] 7.1 Komponen `FacebookFeed.jsx`: iframe `https://www.facebook.com/plugins/page.php?href={encodeURIComponent(profil.facebook)}&tabs=timeline&width=500&height=600&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=false`, `loading="lazy"`, lebar responsif (max 500px).
- [ ] 7.2 Fallback: jika `profil.facebook` kosong atau iframe tak load dalam 8s, papar kad "Ikuti kami di Facebook" dengan butang link.
- [ ] 7.3 Letak seksyen sebelum Hubungi; desktop 2 lajur (teks kiri, feed kanan), mobile 1 lajur.

### Fasa 8 — Hubungi & Pengguna (F-11, F-12)
- [ ] 8.1 Borang Contact sedia ada → insert `contact_messages`; tambah honeypot field tersembunyi untuk sekat spam bot.
- [ ] 8.2 S-11 Peti Mesej + lencana belum dibaca.
- [ ] 8.3 S-12 Pengguna: senarai `profiles`, tukar role, toggle aktif (super admin tak boleh nyahaktif diri sendiri).

### Fasa 9 — QA & serahan
- [ ] 9.1 Jalankan semua ujian seksyen 6.
- [ ] 9.2 Kemas kini README: cara login, cara tambah Editor, cara backup.
- [ ] 9.3 Sesi latihan 30 minit untuk Editor.

## 6. Pelan Testing
| Ujian | Cara | Lulus bila |
|-------|------|-----------|
| Login setiap role | Login R-01 dan R-02 | R-02 tak nampak Profil/Mesej/Pengguna |
| RLS tulis tanpa login | Dalam console browser di laman awam: `supabase.from('news').insert({title:'test'})` | Ralat kebenaran, tiada rekod masuk |
| RLS editor → profil | Login R-02, cuba update `site_content` melalui console | Ditolak |
| Editor naik pangkat | Login R-02, `update profiles set role='super_admin'` melalui console | Ditolak |
| Draf tak bocor | Simpan berita Draf, buka laman awam incognito | Tak muncul |
| Upload mobile | Tambah berita + gambar 5MB dari telefon | Fail dalam Storage ≤ 400KB, gambar muncul |
| Fallback | Tukar `VITE_SUPABASE_URL` salah di local, `npm run dev` | Laman papar data fallback, tiada skrin putih |
| Refresh di route admin | Buka `/#/admin/berita`, tekan refresh | Tiada 404 |
| Facebook | Buka di Chrome mobile dan desktop; cuba dengan ad blocker | Feed muncul / fallback muncul |
| Lighthouse | Chrome DevTools → Lighthouse → Mobile | Performance & Accessibility ≥ 85 |

## 7. Deployment
1. Dalam VS Code, simpan semua fail.
2. Terminal: `npm run build` — pastikan tiada ralat.
3. `git add .` → `git commit -m "Fasa X: ..."` → `git push`.
4. Buka GitHub repo → tab **Actions** → tunggu "Deploy SKTM Website" jadi hijau (±2 minit).
5. Buka `https://cikgufikri23.github.io/sk-taman-muhibbah/` dan tekan Ctrl+Shift+R.
6. Backup bulanan: Supabase → Table Editor → setiap table → Export → CSV → simpan di Drive sekolah.

## 8. Milestone
| Milestone | Tarikh sasaran | Pemilik | Status |
|-----------|----------------|---------|--------|
| Fasa 0–1: Login live | 15/12/2026 | Cikgu Fikri | Belum |
| Fasa 2–4: Panel admin lengkap | 26/12/2026 | Cikgu Fikri | Belum |
| Fasa 5–7: Laman dinamik + redesign + FB | 05/01/2027 | Cikgu Fikri | Belum |
| Fasa 8–9: Serahan & latihan (sebelum sesi persekolahan 2027) | 10/01/2027 | Cikgu Fikri | Belum |

Tarikh ialah cadangan; laraskan ikut masa lapang cuti sekolah.

## 9. Serahan & Revisi
- Diserahkan: URL live, akaun Super Admin, README dikemas kini, video ringkas cara tambah berita.
- Item "Tambahan" (F-11, F-12) boleh ditangguh jika masa suntuk tanpa jejas fungsi utama.

## 10. Risiko
| Risiko | Kurangkan dengan |
|--------|-----------------|
| Project Supabase dijeda sebab tiada aktiviti | Fallback F-08; log masuk panel sekurang-kurangnya seminggu sekali |
| Storage penuh | Compress wajib; semak penggunaan setiap penggal |
| Gambar murid tanpa kebenaran | Polisi: hanya muat naik gambar yang sudah diluluskan; pilih gambar kumpulan/belakang |
| Guru lupa kata laluan | Reset sendiri melalui S-04 |
| Facebook ubah polisi plugin | Fallback kad link sentiasa ada |
| Akaun milik guru yang bertukar sekolah | Daftar GitHub/Supabase guna email rasmi sekolah |

---

## Arahan untuk AI coding tool (copy-paste)

> Baca 01-PRD.md hingga 06-IPD.md. Repo ini ialah `cikgufikri23/sk-taman-muhibbah` (React + Vite + Tailwind, deploy ke GitHub Pages, Supabase sedia ada). Bina mengikut IPD, mulakan dengan Fasa 0. Selepas setiap fasa, berhenti, ringkaskan apa yang siap dan cara untuk test, dan tunggu saya sahkan sebelum sambung fasa seterusnya. Jangan ubah skop atau skema tanpa tanya. Jangan sesekali letak service_role key dalam frontend.
