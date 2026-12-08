# BSD: Portal SK Taman Muhibbah — Fasa 2

## 1. Overview
Database: Supabase Postgres (project sedia ada). Table `site_content` sedia ada dikekalkan dan diperluas untuk kandungan "satu rekod" (profil, visi misi, statistik). Kandungan berbilang rekod (berita, aktiviti, galeri, takwim, pentadbir) dapat table sendiri. Gambar disimpan dalam Storage bucket `media`. Semua akses dikawal RLS.

## 2. Data Model
```mermaid
erDiagram
  auth_users ||--|| profiles : "1-1"
  profiles ||--o{ news : "created_by"
  profiles ||--o{ activities : "created_by"
  profiles ||--o{ gallery : "created_by"
  profiles ||--o{ calendar_events : "created_by"
  site_content
  staff
  contact_messages
```
Semua `created_by` rujuk `profiles.id` (= `auth.users.id`).

## 3. Jadual

### `profiles` (Feature: F-01, F-12)
| Field | Jenis | Wajib | Unik | Default | Penerangan / Validasi |
|-------|-------|-------|------|---------|-----------------------|
| id | uuid | ya | ya | - | PK, FK → `auth.users.id` on delete cascade |
| full_name | text | ya | tidak | '' | Nama guru |
| role | text | ya | tidak | 'editor' | check in ('super_admin','editor') |
| is_active | boolean | ya | tidak | true | false = tak boleh tulis apa-apa |
| created_at | timestamptz | ya | tidak | now() | |

Trigger `on_auth_user_created` cipta baris `profiles` (role editor) bila user dijemput.

### `site_content` (Feature: F-06, F-07) — SEDIA ADA
| Field | Jenis | Wajib | Unik | Default | Penerangan |
|-------|-------|-------|------|---------|-----------|
| id | uuid/bigint | ya | ya | auto | Kekalkan jenis sedia ada |
| slug | text | ya | ya | - | `statistik`, `profil`, `visi_misi` |
| content | jsonb | ya | tidak | '{}' | Struktur ikut slug (bawah) |
| published | boolean | ya | tidak | true | `Stats.jsx` tapis `published = true` |
| updated_at | timestamptz | ya | tidak | now() | Tambah jika belum ada |
| updated_by | uuid | tidak | tidak | auth.uid() | Tambah jika belum ada |

Struktur `content`:
- `statistik`: `{ "murid": 0, "guru": 0, "kelas": 0, "tahun": 2026 }` (kekal serasi dengan `Stats.jsx`)
- `profil`: `{ "name", "code", "address", "phone", "fax", "email", "slogan", "established", "operatingHours", "ppd", "facebook", "logo_url", "hero_image_url", "map_embed_url" }` — `facebook` dipakai oleh F-09; `logo_url` dan `hero_image_url` oleh F-10
- `visi_misi`: `{ "vision": "", "mission": [], "objectives": [] }`

### `staff` (Feature: F-06)
| Field | Jenis | Wajib | Unik | Default | Penerangan |
|-------|-------|-------|------|---------|-----------|
| id | bigint identity | ya | ya | auto | |
| name | text | ya | tidak | - | ≤ 120 aksara |
| position | text | ya | tidak | - | Guru Besar, PK Pentadbiran, dsb |
| image_url | text | tidak | tidak | null | URL Storage |
| sort_order | int | ya | tidak | 0 | Susunan paparan |
| published | boolean | ya | tidak | true | |

### `news` (Feature: F-02)
| Field | Jenis | Wajib | Unik | Default | Penerangan |
|-------|-------|-------|------|---------|-----------|
| id | bigint identity | ya | ya | auto | |
| slug | text | ya | ya | dijana dari tajuk | Untuk S-02 |
| title | text | ya | tidak | - | 5–150 aksara |
| excerpt | text | tidak | tidak | null | ≤ 300 aksara |
| body | text | tidak | tidak | null | Markdown ringkas |
| category | text | ya | tidak | 'Pengumuman' | check in ('Pengumuman','Akademik','Kokurikulum','Sukan','Pencapaian','Lain-lain') |
| image_url | text | tidak | tidak | null | |
| image_alt | text | tidak | tidak | null | |
| date | date | ya | tidak | current_date | |
| status | text | ya | tidak | 'draft' | check in ('draft','published') |
| is_pinned | boolean | ya | tidak | false | Papar di jalur Pengumuman |
| created_by | uuid | ya | tidak | auth.uid() | |
| created_at / updated_at | timestamptz | ya | tidak | now() | |

Index: `(status, date desc)`.

### `activities` (Feature: F-03)
Field: `id`, `title` (≤150), `description` (≤500), `category` (text), `date` (date), `image_url`, `image_alt`, `status` ('draft'/'published'), `created_by`, `created_at`, `updated_at`. Index `(status, date desc)`.

### `gallery` (Feature: F-04)
Field: `id`, `title` (≤150), `category` (text), `image_url` (wajib), `image_path` (path dalam bucket untuk padam fail), `image_alt`, `sort_order` (int, 0), `status`, `created_by`, `created_at`.

### `calendar_events` (Feature: F-05)
Field: `id`, `title` (≤150), `start_date` (date, wajib), `end_date` (date, null; check `end_date >= start_date`), `category` (check in ('Akademik','Cuti','Kokurikulum','Peperiksaan','Program')), `description` (≤300), `status`, `created_by`, `created_at`.

### `contact_messages` (Feature: F-11)
Field: `id`, `name` (2–100), `email` (format email), `phone` (null, ≤ 20), `subject` (≤150), `message` (10–2000), `is_read` (false), `created_at`. Padam rekod > 12 bulan (PDPA).

## 4. Access Control
| Table | R-01 Super Admin | R-02 Editor | R-03 Pelawat (anon) |
|-------|-----------------|-------------|---------------------|
| profiles | CRUD | R (rekod sendiri) | - |
| site_content | CRUD | R | R (published) |
| staff | CRUD | R | R (published) |
| news | CRUD | CRUD | R (published) |
| activities | CRUD | CRUD | R (published) |
| gallery | CRUD | CRUD | R (published) |
| calendar_events | CRUD | CRUD | R (published) |
| contact_messages | R, U, D | - | C sahaja |
| Storage `media` | CRUD | CRUD | R |

Editor dibenarkan edit/padam rekod editor lain (staf kecil, saling bantu). Jika mahu "rekod sendiri sahaja", tukar policy kepada `created_by = auth.uid()`.

### RLS (SQL)
```sql
-- Helper: role semasa (security definer elak rekursi RLS)
create or replace function public.current_role_name()
returns text language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid() and is_active = true
$$;

create or replace function public.is_staff() returns boolean language sql stable as $$
  select public.current_role_name() in ('super_admin','editor')
$$;
create or replace function public.is_super() returns boolean language sql stable as $$
  select public.current_role_name() = 'super_admin'
$$;

-- profiles
alter table profiles enable row level security;
create policy "profiles self read" on profiles for select using (id = auth.uid() or is_super());
create policy "profiles super write" on profiles for all using (is_super()) with check (is_super());

-- site_content & staff: awam baca published, super tulis, editor baca
alter table site_content enable row level security;
create policy "sc public read" on site_content for select using (published = true or is_staff());
create policy "sc super write" on site_content for all using (is_super()) with check (is_super());

alter table staff enable row level security;
create policy "staff public read" on staff for select using (published = true or is_staff());
create policy "staff super write" on staff for all using (is_super()) with check (is_super());

-- news / activities / gallery / calendar_events (ulang corak sama untuk setiap table)
alter table news enable row level security;
create policy "news public read" on news for select using (status = 'published' or is_staff());
create policy "news staff insert" on news for insert with check (is_staff());
create policy "news staff update" on news for update using (is_staff()) with check (is_staff());
create policy "news staff delete" on news for delete using (is_staff());

-- contact_messages
alter table contact_messages enable row level security;
create policy "msg anon insert" on contact_messages for insert to anon, authenticated with check (true);
create policy "msg super read" on contact_messages for select using (is_super());
create policy "msg super update" on contact_messages for update using (is_super());
create policy "msg super delete" on contact_messages for delete using (is_super());

-- Storage bucket media (public bucket untuk baca)
create policy "media staff upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_staff());
create policy "media staff update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_staff());
create policy "media staff delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_staff());
```
Nota: tiada policy UPDATE `profiles` untuk editor, jadi editor tak boleh naikkan role sendiri.

## 5. Storan Fail
- Bucket `media` (public). Folder: `news/`, `activities/`, `gallery/`, `staff/`, `site/` (logo, hero).
- Nama fail: `{folder}/{yyyy}/{uuid}.webp`.
- Had: 2 MB per fail di bucket (set "File size limit"), MIME `image/jpeg,image/png,image/webp`. Client compress dahulu ke ≤ 1600px.
- Bila rekod dipadam, frontend padam fail dalam `image_path` juga.

## 6. Setup Script (Fasa 0)
Satu fail `supabase/setup.sql` dijalankan SEKALI dalam Supabase SQL Editor. Ia mesti idempotent (`create table if not exists`, `create or replace`, `drop policy if exists` sebelum `create policy`, `on conflict do nothing` untuk seed). Kandungan:
1. Cipta table `profiles`, `staff`, `news`, `activities`, `gallery`, `calendar_events`, `contact_messages`; `alter table site_content add column if not exists updated_at/updated_by`.
2. Function helper + trigger `on_auth_user_created` + trigger `updated_at`.
3. Semua RLS policy seksyen 4.
4. Cipta bucket `media` (`insert into storage.buckets ... on conflict do nothing`) + policy storage.
5. Seed: baris `site_content` untuk `profil` dan `visi_misi` daripada `sampleData.js` (`statistik` sedia ada tak disentuh); senarai `staff` placeholder.
6. Selepas run: jemput akaun Cikgu Fikri, kemudian `update profiles set role='super_admin' where id = (select id from auth.users where email='...');`

## 7. Migrasi Data Sedia Ada
- Sumber: `src/data/sampleData.js`. Kebanyakan placeholder, jadi hanya `schoolInfo` dan `visionMission` di-seed. Berita/aktiviti/galeri/takwim dimasukkan semula melalui panel dengan data sebenar.
- `sampleData.js` dikekalkan sebagai fallback (F-08) tapi dibuang gambar picsum/pravatar; ganti dengan gambar dalam `public/`.
- Semakan: selepas seed, buka S-01 dan pastikan Header/Footer papar alamat dan telefon sama dengan README.

## 8. Backup & Retention
- Bulanan: Table Editor → Export to CSV untuk setiap table, simpan dalam Google Drive sekolah.
- `contact_messages` > 12 bulan dipadam (manual bulanan atau `pg_cron` jika tersedia).
