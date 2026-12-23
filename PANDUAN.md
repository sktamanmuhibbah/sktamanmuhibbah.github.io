# PANDUAN PASANG — Portal SK Taman Muhibbah Versi 2

Panduan ini untuk pasang versi baharu: panel admin, login, Facebook feed dan rupa baharu.
Ikut langkah mengikut turutan. Anggaran masa: 30–45 minit.

---

## LANGKAH 1 — Salin fail baharu ke projek (VS Code)

1. Extract fail `sk-taman-muhibbah-v2.zip`.
2. Buka folder projek lama dalam File Explorer (folder yang ada `package.json`).
3. Salin **semua** isi folder hasil extract ke dalam folder projek lama. Bila ditanya, pilih **Replace / Gantikan semua**.
4. Buka folder projek dalam VS Code.
5. Buka **Terminal → New Terminal**, kemudian taip:

```bash
npm install
```

Tunggu sampai siap (1–2 minit).

---

## LANGKAH 2 — Sediakan database di Supabase

1. Log masuk ke https://supabase.com, kemudian buka project sekolah.
2. Menu kiri: **SQL Editor**, kemudian **New query**.
3. Dalam VS Code, buka fail `supabase/setup.sql`. Tekan Ctrl+A, kemudian Ctrl+C.
4. Tampal dalam SQL Editor Supabase, kemudian tekan **Run**.
5. Mesti keluar "Success. No rows returned". Kalau keluar ralat merah, ambil screenshot dan tanya.
6. Ulang langkah 2 hingga 4 dengan fail `supabase/keselamatan.sql`. Di hujung, ia memaparkan senarai akaun yang boleh masuk panel.

> Skrip ini selamat dijalankan semula. Ia menaik taraf table `profiles` dan `site_content` yang sedia ada dari skrip lama (tak padam data). Akaun admin lama cikgu automatik jadi **Super Admin**, dan nilai statistik sedia ada dikekalkan.
> Kalau skrip ini pernah gagal separuh jalan, tak mengapa. Tampal dan Run semula dari awal.

---

## LANGKAH 3 — Tetapan login (Supabase)

### 3a. Tutup pendaftaran awam
**Authentication → Sign In / Providers** (atau "Providers"). Matikan **Allow new users to sign up**, kemudian Save.
Ini supaya orang luar tak boleh daftar sendiri.

### 3b. Alamat website
**Authentication → URL Configuration**:
- **Site URL:** `https://sktamanmuhibbah.github.io/`
- **Redirect URLs:** tambah dua alamat:
  - `https://sktamanmuhibbah.github.io/`
  - `http://localhost:5173/`

Kemudian Save.

### 3c. Cipta akaun cikgu sendiri
(Langkau 3c dan 3d jika akaun cikgu sudah ada di Authentication → Users dan di table `profiles` ia sudah berperanan `super_admin`. Semak di Table Editor → profiles.)

**Authentication → Users → Add user → Send invitation**. Masukkan e-mel cikgu.
Buka e-mel jemputan, klik pautan, dan cikgu akan dibawa ke website untuk set kata laluan.

> Kalau pautan e-mel membuka halaman kosong, ini biasanya sebab Langkah 3b belum di-Save atau website versi baharu belum di-push (Langkah 5). Buat Langkah 5 dulu, kemudian hantar jemputan semula.

### 3d. Jadikan akaun cikgu Super Admin
Kembali ke **SQL Editor → New query**, tampal arahan ni (tukar e-mel), kemudian Run:

```sql
update public.profiles set role = 'super_admin', is_active = true, full_name = 'Cikgu Fikri'
where email = 'EMEL_CIKGU@contoh.com';
```

---

## LANGKAH 4 — Uji di komputer dulu (pilihan tapi digalakkan)

1. Supabase → **Project Settings → API**. Salin **Project URL** dan **anon / publishable key**.
   **JANGAN** salin `service_role` / secret key.
2. Dalam VS Code, cipta fail baharu bernama `.env` di folder utama (sebelah `package.json`):

```
VITE_SUPABASE_URL=https://kmrqmpxdaahrsdomwxwt.supabase.co
VITE_SUPABASE_ANON_KEY=(tampal publishable key di sini)
```

3. Terminal: `npm run dev`. Buka alamat yang keluar, contoh `http://localhost:5173/`.
4. Skrol ke bawah sekali, kemudian tekan **Log masuk staf**.

Fail `.env` tak akan naik ke GitHub (sudah disekat dalam `.gitignore`).

---

## LANGKAH 5 — Terbitkan ke website (push ke GitHub)

Dalam VS Code:
1. Klik ikon **Source Control** di kiri (ikon cabang).
2. Taip mesej, contoh: `Versi 2: panel admin, login, FB feed, rupa baharu`.
3. Tekan **Commit**, kemudian **Sync Changes / Push**.

Atau melalui Terminal:

```bash
git add .
git commit -m "Versi 2: panel admin, login, FB feed, rupa baharu"
git push
```

4. Buka repo di GitHub, kemudian tab **Actions**. Tunggu "Deploy SKTM Website" bertukar hijau (±2 minit).
5. Buka https://sktamanmuhibbah.github.io/ dan tekan Ctrl+Shift+R.

GitHub Secrets (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) sudah ada dalam repo, jadi tak perlu ubah apa-apa.

---

## LANGKAH 6 — Isi kandungan sebenar

Pergi ke website → **Log masuk staf** (bawah sekali) atau terus ke
`https://sktamanmuhibbah.github.io/#/admin`

Isi mengikut turutan ini:
1. **Profil Sekolah → Maklumat sekolah:** muat naik logo dan gambar banner (gambar bangunan sekolah), semak telefon dan e-mel, dan pastikan pautan Facebook betul.
2. **Profil Sekolah → Pentadbir:** nama dan gambar Guru Besar serta PK.
3. **Profil Sekolah → Statistik:** bilangan murid, guru dan kelas.
4. **Berita, Aktiviti, Galeri, Takwim:** tambah kandungan sebenar.

Seksyen yang belum ada data akan disembunyikan secara automatik. Laman tak akan nampak kosong atau papar data palsu.

### Peta Google (pilihan)
Google Maps → cari sekolah → **Kongsi → Benamkan peta** → salin alamat di dalam `src="..."` sahaja → tampal dalam **Profil Sekolah → Pautan embed Google Maps**.

---

## Tambah guru lain sebagai Editor

1. Panel admin → **Pengguna** → isi e-mel dan nama guru → **Hantar jemputan**.
2. Guru klik pautan dalam e-mel dan set kata laluan.
3. Guru akan muncul dalam senarai **Pengguna** sebagai Editor yang aktif.

Akaun yang dicipta terus di Supabase Dashboard tidak aktif sehingga Super Admin menanda **Aktif** dalam menu Pengguna.

| Boleh buat | Editor | Super Admin |
|---|---|---|
| Berita, Aktiviti, Galeri, Takwim | ✓ | ✓ |
| Profil sekolah, Statistik, Pentadbir | – | ✓ |
| Peti mesej, Urus pengguna | – | ✓ |

---

## Penyelenggaraan

- **Sebulan sekali:** Supabase → Table Editor → setiap jadual → Export → CSV, kemudian simpan di Google Drive sekolah.
- **Projek percuma Supabase boleh "tidur"** kalau lama tiada aktiviti. Log masuk panel sekurang-kurangnya seminggu sekali. Kalau Supabase tidur, laman masih papar maklumat asas sekolah.
- **Peti mesej:** padam mesej yang lebih 12 bulan (PDPA).
- Jangan muat naik gambar murid tanpa kebenaran ibu bapa.

## Masalah biasa

| Masalah | Penyelesaian |
|---|---|
| Login: "tiada akses" | Langkah 2 belum dijalankan, atau akaun dinyahaktif dalam panel Pengguna |
| Menu Profil/Mesej/Pengguna tak nampak | Akaun masih Editor. Buat Langkah 3d |
| Gagal muat naik gambar | Pastikan Langkah 2 berjaya (bucket `media` dicipta) |
| Feed Facebook tak keluar | Page mesti page awam, bukan profil peribadi atau group. Ad blocker juga boleh sekat feed; dalam kes itu butang "Ikuti" akan keluar |
| Pautan e-mel reset "tamat tempoh" | Tekan "Lupa kata laluan?" sekali lagi untuk minta pautan baharu |
