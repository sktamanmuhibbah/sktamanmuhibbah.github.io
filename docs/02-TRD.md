# TRD: Portal SK Taman Muhibbah — Fasa 2

## 1. Overview
Kekalkan stack sedia ada. Frontend React + Vite + Tailwind dibina oleh GitHub Actions dan dihost di GitHub Pages. Supabase jadi "CMS": Postgres untuk kandungan, Auth untuk login admin, Storage untuk gambar. Panel admin ialah sebahagian daripada app React yang sama, di laluan `/#/admin`. Tiada server sendiri; semua kawalan akses dibuat oleh Row Level Security (RLS) Supabase.

## 2. Technical Goals
- Kos hosting RM0 (GitHub Pages + Supabase free tier).
- Laman awam load pantas di telefon (sasaran LCP < 2.5s di 4G).
- Panel admin boleh guna sepenuhnya di telefon (guru update dari lapangan).
- Laman awam tak bergantung 100% pada Supabase (fallback F-08).

## 3. Technology Stack
| Layer | Teknologi | Fungsi | Sebab dipilih |
|-------|-----------|--------|---------------|
| Frontend | React 18 + Vite 4 + Tailwind 3 (sedia ada) | Laman awam + panel admin | Dah ada, tak perlu tukar |
| Routing | `react-router-dom` dengan `HashRouter` | `/#/` awam, `/#/admin/...` panel | GitHub Pages tak sokong SPA fallback; hash route elak 404 bila refresh |
| Backend | Supabase (tiada middleware) | API auto dari Postgres | Dah ada project, RLS cukup untuk skop ini |
| Database | Supabase Postgres | Kandungan portal | SQL, RLS, Table Editor sebagai backup cara edit |
| Auth | Supabase Auth (email + password) | Login R-01, R-02 | Percuma, ada reset password |
| Storan fail | Supabase Storage, bucket `media` (public read) | Gambar berita, galeri, pentadbir | Satu tempat dengan DB; RLS untuk upload |
| Resize gambar | `browser-image-compression` (client) | Kecilkan gambar sebelum upload (max 1600px, ~300KB) | Jimat kuota 1GB storage, laju di mobile |
| Ikon | `lucide-react` (sedia ada) | Ikon UI | Dah ada |
| Integrasi | Facebook Page Plugin (iframe) | Feed FB | Rasmi, percuma, tiada App ID/token |
| Hosting | GitHub Pages via `.github/workflows/deploys.yml` | Deploy auto bila push `main` | Sedia ada |

## 4. Seni Bina
```mermaid
flowchart LR
  V[Pelawat R-03] -->|HTTPS| GP[GitHub Pages: React app]
  A[Admin R-01/R-02] -->|/#/admin| GP
  GP -->|anon key + JWT| SB[(Supabase)]
  SB --> DB[(Postgres + RLS)]
  SB --> ST[(Storage: media)]
  SB --> AU[Auth]
  GP -->|iframe| FB[Facebook Page Plugin]
```

## 5. Authentication & Authorization
- Login: `supabase.auth.signInWithPassword`. Reset: `resetPasswordForEmail` dengan `redirectTo` ke `https://cikgufikri23.github.io/sk-taman-muhibbah/#/admin/reset`.
- Sign-up awam DIMATIKAN di Supabase Dashboard → Authentication → Sign In / Providers → "Allow new users to sign up" = off. Akaun baharu dicipta oleh R-01 melalui Dashboard → Users → Invite.
- Role disimpan dalam table `profiles` (BSD). Frontend guna role hanya untuk sorok menu; kebenaran sebenar dikuatkuasa oleh RLS di server.
- Sesi: default Supabase (access token 1 jam, auto refresh). Logout panggil `signOut()`.
- Route guard `RequireAuth` di frontend redirect ke `/#/admin/login` jika tiada sesi. Ini UX sahaja, bukan keselamatan.

## 6. Keselamatan
- Hanya `VITE_SUPABASE_URL` dan publishable/anon key dalam frontend. TIADA `service_role` key dalam repo, `.env`, atau GitHub secrets yang dipakai oleh build frontend.
- `.env.example` sekarang mengandungi URL dan publishable key sebenar. Itu tak bocor rahsia (key ni memang awam), tetapi ia selamat hanya jika RLS aktif pada SEMUA table. Tukar nilai dalam `.env.example` kepada placeholder supaya amalan jelas.
- RLS aktif pada setiap table dan bucket, policy ditulis dalam BSD seksyen 4. Table baharu tanpa policy = tertutup.
- Validasi input: constraint di DB (`check`, `not null`, panjang teks) + validasi borang di frontend.
- Kandungan berita dipaparkan sebagai teks biasa / Markdown yang di-sanitize. Jangan guna `dangerouslySetInnerHTML` dengan input mentah.
- PDPA: tiada data murid. Gambar murid hanya dimuat naik jika ada kebenaran ibu bapa (polisi sekolah). Borang hubungi (F-11) simpan nama, email, telefon pelawat; hanya R-01 boleh baca; padam selepas 12 bulan.
- Backup: Supabase free tier tiada backup automatik yang boleh dimuat turun. Export CSV setiap table sebulan sekali (IPD seksyen 7).

## 7. Had & Kuota Platform
| Item | Had free tier (perlu disahkan di pricing Supabase semasa) | Kesan |
|------|-----------------|-------|
| Database | ~500 MB | Lebih dari cukup untuk teks |
| Storage | ~1 GB | ±3,000 gambar pada 300KB. Wajib compress |
| Project idle | Project dijeda selepas tempoh tiada aktiviti (lazimnya 7 hari) | Fallback F-08 elak laman kosong; buka dashboard sekali seminggu atau pastikan ada trafik |
| Email auth | Had email per jam yang rendah dengan SMTP terbina | Cukup untuk 5 admin; guna SMTP sendiri jika perlu |
| GitHub Pages | Laman awam, 1 GB, bandwidth lembut ~100 GB/bulan | Cukup |

## 8. Integrasi
- Facebook Page Plugin: iframe `https://www.facebook.com/plugins/page.php?href=...&tabs=timeline&width=500&height=600`. Plugin ini masih disokong; yang Meta hentikan pada 10/02/2026 ialah plugin Like dan Comment. Page mesti awam dan tiada sekatan umur/negara. Sediakan fallback kad link jika iframe disekat.
- Tiada integrasi lain dalam Fasa 2.

## 9. Deployment & Environment
- Repo: `github.com/cikgufikri23/sk-taman-muhibbah`, branch `main`.
- GitHub Secrets sedia ada: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- URL: `https://cikgufikri23.github.io/sk-taman-muhibbah/` (Vite `base: '/sk-taman-muhibbah/'`).
- Supabase Auth → URL Configuration: Site URL dan Redirect URLs mesti termasuk URL di atas dan `http://localhost:5173`.
- Pemilik akaun: disyorkan akaun GitHub dan Supabase didaftar guna email rasmi sekolah/DELIMa, bukan email peribadi, supaya boleh diserah bila guru bertukar.

## 10. Andaian & Soalan Terbuka
- Andaian: kekal GitHub Pages. Kalau nak URL bersih (`/admin` tanpa `#`), pindah ke Cloudflare Pages (`cloudflare.toml` dah ada) dan tukar ke `BrowserRouter`.
- Soalan: adakah `site_content` sekarang ada RLS aktif? Perlu disemak dalam Supabase sebelum Fasa 1.
