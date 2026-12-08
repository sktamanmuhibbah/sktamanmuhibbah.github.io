# PRD: Portal SK Taman Muhibbah — Fasa 2 (CMS, Login, FB Feed, Redesign)
Tarikh: 08/12/2026 | Versi: 1.0 | Pemilik: Cikgu Fikri (Guru Digital), SK Taman Muhibbah (JBA8028)

## 1. Overview
Portal sekolah sedia ada (React + Vite + Tailwind, host di GitHub Pages) dinaik taraf supaya guru yang dilantik boleh kemas kini kandungan (berita, aktiviti, galeri, takwim, profil, statistik) melalui panel admin yang dilindungi login, tanpa sentuh code. Portal juga dapat paparan baharu yang lebih moden dan seksyen feed Facebook rasmi sekolah.

## 2. Masalah Semasa
- Hampir semua kandungan ditulis terus dalam `src/data/sampleData.js`. Nak tukar satu tajuk berita pun kena buka VS Code, edit, commit, push, tunggu GitHub Actions build.
- Hanya seksyen Statistik yang baca dari Supabase (`site_content`, slug `statistik`), dan itu pun kena edit melalui dashboard Supabase.
- Data masih placeholder (gambar picsum/pravatar, nama "Nama Guru Besar", statistik 0).
- Tiada login. Tiada cara selamat untuk orang lain bantu kemas kini.
- Rupa masih "template": gradient ungu penuh skrin, logo "SK" teks, gambar stok.
- Facebook hanya berupa link butang, tiada paparan post terkini.

## 3. Product Goal
1. Guru bukan IT boleh terbitkan satu berita baharu (dengan gambar) dalam bawah 3 minit, dari telefon atau laptop, tanpa VS Code.
2. 100% kandungan di laman utama datang dari Supabase (kecuali teks reka bentuk tetap).
3. Hanya akaun yang didaftarkan oleh Super Admin boleh login; tiada pendaftaran awam.
4. Skor Lighthouse mobile Performance dan Accessibility sekurang-kurangnya 85 selepas redesign.

## 4. Pengguna & Role
| ID | Role | Siapa | Apa yang mereka perlu buat |
|----|------|-------|----------------------------|
| R-01 | Super Admin | Cikgu Fikri / Guru Digital | Semua kerja Editor + urus akaun pengguna, tetapan sekolah, statistik |
| R-02 | Editor | Guru yang dilantik (contoh: setiausaha kokurikulum, guru media) | Tambah/edit/padam berita, aktiviti, galeri, takwim |
| R-03 | Pelawat | Ibu bapa, murid, komuniti, PPD | Baca kandungan, lihat feed FB, hantar borang hubungi |

## 5. Features
| ID | Feature | Penerangan | Role | Keutamaan | Hasil yang dijangka |
|----|---------|-----------|------|-----------|--------------------|
| F-01 | Login admin | Login email + kata laluan (Supabase Auth), lupa kata laluan, logout. Tiada sign-up awam | R-01, R-02 | Wajib | Hanya akaun berdaftar boleh masuk `/#/admin` |
| F-02 | Urus Berita | Senarai, tambah, edit, padam, draf/terbit, gambar | R-01, R-02 | Wajib | Berita baharu terus muncul di laman utama |
| F-03 | Urus Aktiviti | CRUD aktiviti + kategori + tarikh + gambar | R-01, R-02 | Wajib | Seksyen Aktiviti ikut data DB |
| F-04 | Urus Galeri | Upload gambar (auto resize), tajuk, kategori, susunan | R-01, R-02 | Wajib | Galeri dan lightbox ikut data DB |
| F-05 | Urus Takwim | CRUD acara takwim | R-01, R-02 | Wajib | Seksyen Takwim ikut data DB |
| F-06 | Urus Profil Sekolah | Maklumat sekolah, visi, misi, objektif, senarai pentadbir + gambar | R-01 | Wajib | Header, Hero, About, Contact, Footer ikut data DB |
| F-07 | Urus Statistik | Bilangan murid, guru, kelas (guna `site_content` sedia ada) | R-01 | Wajib | Kekal serasi dengan `Stats.jsx` sedia ada |
| F-08 | Paparan awam dinamik | Semua seksyen baca dari Supabase; fallback ke `sampleData.js` jika gagal | R-03 | Wajib | Laman tak kosong walaupun Supabase down |
| F-09 | Feed Facebook | Seksyen "Terkini di Facebook" guna Facebook Page Plugin (timeline) | R-03 | Penting | Post terkini page sekolah dipaparkan |
| F-10 | Redesign moden | Palette, tipografi, hero gambar sebenar, logo sebenar, susun atur baharu | R-03 | Penting | Rupa profesional, mesra mobile |
| F-11 | Borang hubungi berfungsi | Mesej disimpan ke DB, dibaca dalam panel admin | R-03, R-01 | Tambahan | Mesej tak hilang |
| F-12 | Urus Pengguna | Super Admin tukar role / nyahaktif Editor dalam panel | R-01 | Tambahan | Tak perlu buka dashboard Supabase |

## 6. Di Luar Skop
- Login untuk ibu bapa atau murid, portal keputusan peperiksaan, data peribadi murid.
- Sign-up awam, login Google/Facebook.
- Aplikasi mobile native, notifikasi push.
- Butang Like/Comment Facebook (Meta dah hentikan plugin ini pada 10/02/2026).
- Domain sendiri (.edu.my) — boleh tambah kemudian.

## 7. Kriteria Penerimaan
- F-01 siap bila: akaun Editor boleh login dan nampak dashboard; orang tanpa akaun ditolak; cubaan tulis data guna anon key tanpa login gagal (disekat RLS).
- F-02 hingga F-05 siap bila: Editor tambah rekod dengan gambar dari telefon, tekan Terbit, dan rekod muncul di laman awam selepas refresh tanpa build semula.
- F-06 siap bila: tukar nombor telefon sekolah di panel mengubah Header, Contact dan Footer serentak.
- F-07 siap bila: nilai yang disimpan dipaparkan oleh seksyen Statistik sedia ada.
- F-08 siap bila: matikan internet ke Supabase (atau URL salah) dan laman masih papar data fallback tanpa skrin putih.
- F-09 siap bila: feed page FB sekolah muncul di desktop dan mobile, dan jika disekat (ad blocker) paparan butang "Lawati Facebook kami" muncul.
- F-10 siap bila: semua gambar stok dibuang, logo sebenar dipakai, Lighthouse mobile ≥ 85 untuk Performance dan Accessibility.

## 8. Andaian
1. Supabase project sedia ada (`kmrqmpxdaahrsdomwxwt`) akan terus digunakan, pelan percuma.
2. Kekal di GitHub Pages dengan workflow `deploys.yml` sedia ada.
3. Page Facebook rasmi ialah `facebook.com/sktamanmuhibbah` dan ia page awam (bukan profil peribadi atau group). Perlu disahkan.
4. Bilangan admin kecil: 1 Super Admin, 2–5 Editor.
5. Warna identiti sekolah dikekalkan sekitar ungu + emas (dari kod sedia ada), tapi dijadikan lebih kalem. Jika logo rasmi guna warna lain, DBD dikemas kini.

## 9. Soalan Terbuka
1. Ada fail logo rasmi sekolah (PNG/SVG)?
2. Siapa guru yang akan jadi Editor, dan berapa orang?
3. Ada gambar sebenar sekolah (bangunan, perhimpunan, aktiviti) yang boleh diguna, dan sudah ada kebenaran untuk gambar murid?
4. Adakah Guru Besar perlu luluskan berita sebelum terbit (workflow kelulusan)? Versi ini andaikan tidak.

## 10. Changelog
| Tarikh | Perubahan |
|--------|-----------|
| 08/12/2026 | Versi 1.0 — skop Fasa 2 berdasarkan repo `cikgufikri23/sk-taman-muhibbah` |
