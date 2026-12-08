# AFD: Portal SK Taman Muhibbah — Fasa 2

## 1. Overview
Pelawat (R-03) masuk ke laman utama satu halaman (one-page) dan skrol seksyen demi seksyen. Admin (R-01, R-02) masuk melalui link kecil "Log Masuk Staf" di footer, atau terus ke `/#/admin`, login, dan urus kandungan melalui dashboard dengan menu kiri (desktop) atau menu bawah (mobile).

## 2. Senarai Skrin
| ID | Skrin | Role | Feature | Tujuan | Data dipaparkan (rujuk BSD) |
|----|-------|------|---------|--------|-----------------------------|
| S-01 | Laman Utama `/#/` | R-03 | F-08, F-09, F-10, F-11 | Paparan awam semua seksyen | `site_content`, `staff`, `news`, `activities`, `gallery`, `calendar_events` (published sahaja) |
| S-02 | Butiran Berita `/#/berita/:slug` | R-03 | F-02, F-08 | Baca berita penuh | `news` |
| S-03 | Login `/#/admin/login` | R-01, R-02 | F-01 | Masuk panel | - |
| S-04 | Lupa / Reset Kata Laluan `/#/admin/reset` | R-01, R-02 | F-01 | Hantar link reset, set kata laluan baharu | - |
| S-05 | Dashboard `/#/admin` | R-01, R-02 | F-01 | Ringkasan: bilangan rekod, draf, mesej baharu, pintasan "Tambah Berita" | kiraan dari semua table |
| S-06 | Urus Berita `/#/admin/berita` | R-01, R-02 | F-02 | Senarai + borang tambah/edit | `news` |
| S-07 | Urus Aktiviti `/#/admin/aktiviti` | R-01, R-02 | F-03 | Senarai + borang | `activities` |
| S-08 | Urus Galeri `/#/admin/galeri` | R-01, R-02 | F-04 | Grid gambar, upload berbilang, susun | `gallery`, Storage `media` |
| S-09 | Urus Takwim `/#/admin/takwim` | R-01, R-02 | F-05 | Senarai ikut bulan + borang | `calendar_events` |
| S-10 | Profil Sekolah `/#/admin/profil` | R-01 | F-06, F-07 | Tab: Maklumat Sekolah, Visi & Misi, Pentadbir, Statistik | `site_content` (slug `profil`, `visi_misi`, `statistik`), `staff` |
| S-11 | Peti Mesej `/#/admin/mesej` | R-01 | F-11 | Baca, tanda dibaca, padam | `contact_messages` |
| S-12 | Urus Pengguna `/#/admin/pengguna` | R-01 | F-12 | Senarai admin, tukar role, aktif/nyahaktif | `profiles` |

### Seksyen dalam S-01 (susunan baharu, F-10)
Header → Hero (gambar sekolah sebenar) → Pengumuman Ringkas (1 baris, berita `is_pinned`) → Tentang & Pentadbir → Statistik → Berita Terkini (3 terbaru) → Aktiviti → Galeri → Takwim (acara akan datang) → Terkini di Facebook (F-09) → Hubungi (F-11) → Footer (link "Log Masuk Staf").

## 3. Key User Journeys

### Journey: Terbitkan berita dari telefon (R-02)
1. Buka S-03, masukkan email dan kata laluan. Jika salah: mesej "Email atau kata laluan tidak tepat".
2. Masuk S-05. Tekan "Tambah Berita".
3. Di S-06, isi Tajuk, Kategori, Tarikh, Ringkasan, Isi, pilih gambar dari galeri telefon. Gambar dikompres automatik, progress bar dipaparkan.
4. Pilih status "Terbit" dan tekan Simpan. Toast "Berita diterbitkan".
5. Tekan "Lihat di laman" → buka S-02 dalam tab baharu.

### Journey: Kemas kini statistik awal tahun (R-01)
1. Login (S-03) → S-10 tab Statistik.
2. Ubah Murid, Guru, Kelas, Tahun. Simpan.
3. Seksyen Statistik di S-01 berubah selepas refresh.

### Journey: Tambah guru baharu sebagai Editor (R-01)
1. Supabase Dashboard → Authentication → Users → Invite user (email guru).
2. Guru klik link dalam email, set kata laluan (S-04).
3. R-01 buka S-12, pastikan role `editor` dan status aktif.

### Journey: Pelawat cari maklumat (R-03)
1. Buka S-01, nampak hero, pengumuman pinned.
2. Skrol ke Berita, tekan satu berita → S-02 → butang "Kembali".
3. Skrol ke Facebook, baca post terkini atau tekan "Ikuti di Facebook".
4. Isi borang Hubungi → "Mesej dihantar" (F-11).

## 4. App Flow Diagram
```mermaid
flowchart TD
  S01[S-01 Laman Utama] --> S02[S-02 Butiran Berita]
  S02 --> S01
  S01 -->|Footer: Log Masuk Staf| S03[S-03 Login]
  S03 -->|berjaya| S05[S-05 Dashboard]
  S03 -->|lupa| S04[S-04 Reset]
  S04 --> S03
  S03 -->|gagal| S03
  S05 --> S06[S-06 Berita]
  S05 --> S07[S-07 Aktiviti]
  S05 --> S08[S-08 Galeri]
  S05 --> S09[S-09 Takwim]
  S05 -->|R-01 sahaja| S10[S-10 Profil]
  S05 -->|R-01 sahaja| S11[S-11 Mesej]
  S05 -->|R-01 sahaja| S12[S-12 Pengguna]
  S05 -->|Logout| S01
  X[Buka /#/admin/* tanpa sesi] --> S03
  Y[profiles.is_active = false] -->|paparan: Akaun dinyahaktif| S03
```

## 5. Navigasi
| Menu | R-01 | R-02 |
|------|------|------|
| Dashboard | ✓ | ✓ |
| Berita, Aktiviti, Galeri, Takwim | ✓ | ✓ |
| Profil Sekolah (termasuk Statistik) | ✓ | - |
| Peti Mesej | ✓ | - |
| Pengguna | ✓ | - |
| Lihat Laman, Logout | ✓ | ✓ |

Desktop: sidebar kiri. Mobile: bottom nav 5 ikon (Dashboard, Berita, Galeri, Takwim, Lagi).

## 6. Keadaan Khas
- Empty state: S-06 hingga S-09 papar ilustrasi ringkas + butang "Tambah yang pertama". Di S-01, seksyen tanpa data published disembunyikan (bukan papar kosong).
- Loading: skeleton card di S-01; spinner pada butang Simpan.
- Ralat rangkaian di S-01: guna data fallback (`sampleData.js`), tiada mesej ralat kepada pelawat; log di console.
- Ralat di panel: toast merah dengan mesej BM ("Gagal simpan. Semak sambungan internet."). Ralat RLS (`42501`): "Anda tiada kebenaran untuk tindakan ini".
- Padam: dialog pengesahan dalam app (bukan `window.confirm`).
- Mobile vs desktop: jadual di panel bertukar jadi senarai kad di skrin < 640px.

## 7. Notifikasi & Automasi
- Email jemputan dan reset kata laluan: dihantar oleh Supabase Auth.
- Tiada notifikasi lain dalam Fasa 2. Lencana bilangan mesej belum dibaca di menu Peti Mesej (F-11).
