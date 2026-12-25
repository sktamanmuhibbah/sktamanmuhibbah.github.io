-- =====================================================================
-- SETUP SUPABASE: Portal SK Taman Muhibbah (Fasa 2)
-- Cara guna: Supabase Dashboard -> SQL Editor -> New query -> tampal SEMUA
-- kandungan fail ini -> Run.
-- Selamat dijalankan semula (tidak padam data sedia ada).
-- =====================================================================

-- ---------- 1. PROFILES (akaun admin) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '',
  role text not null default 'editor',
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

-- Jika table lama wujud (versi skrip terdahulu), tambah lajur baharu
alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists full_name text not null default '';

-- Salin status dari lajur lama "active" SEKALI sahaja, iaitu semasa is_active mula dicipta.
-- Jika diulang, akaun yang sudah dinyahaktifkan dalam panel akan aktif semula.
do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'profiles' and column_name = 'is_active') then
    alter table public.profiles add column is_active boolean not null default true;
    if exists (select 1 from information_schema.columns
               where table_schema = 'public' and table_name = 'profiles' and column_name = 'active') then
      execute 'update public.profiles set is_active = active';
    end if;
  end if;
end $$;

do $$
declare c record;
begin
  -- salin data dari lajur lama jika ada
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'profiles' and column_name = 'display_name') then
    execute 'update public.profiles set full_name = display_name where coalesce(full_name, '''') = ''''';
  end if;

  -- peranan: admin (lama) -> super_admin (baharu)
  for c in select conname from pg_constraint
           where conrelid = 'public.profiles'::regclass and contype = 'c'
             and pg_get_constraintdef(oid) ilike '%role%'
  loop
    execute format('alter table public.profiles drop constraint %I', c.conname);
  end loop;
  update public.profiles set role = 'super_admin' where role = 'admin';
  alter table public.profiles add constraint profiles_role_check check (role in ('super_admin','editor'));
end $$;

-- Akaun baharu tidak aktif sehingga dijemput melalui menu Pengguna atau diaktifkan Super Admin
alter table public.profiles alter column is_active set default false;

-- Cipta profil automatik bila akaun baharu dijemput
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, is_active) values (new.id, new.email, false)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Akaun yang sudah wujud sebelum skrip ini
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

update public.profiles p set email = u.email
from auth.users u where u.id = p.id and p.email is null;

-- ---------- 2. FUNCTION SEMAK ROLE ----------
create or replace function public.current_role_name()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and is_active = true
$$;

create or replace function public.is_staff()
returns boolean language sql stable set search_path = public as $$
  select coalesce(public.current_role_name() in ('super_admin','editor'), false)
$$;

create or replace function public.is_super()
returns boolean language sql stable set search_path = public as $$
  select coalesce(public.current_role_name() = 'super_admin', false)
$$;

grant execute on function public.current_role_name() to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.is_super() to anon, authenticated;

-- Fungsi nama lama (dari skrip terdahulu) dikekalkan supaya polisi storage lama tidak rosak
create or replace function public.has_editor_access()
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_staff()
$$;
create or replace function public.has_admin_access()
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_super()
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- 3. SITE_CONTENT (sedia ada: statistik, profil, visi_misi) ----------
create table if not exists public.site_content (
  id bigint generated always as identity,
  slug text primary key,
  title text not null default '',
  content jsonb not null default '{}'::jsonb,
  published boolean not null default false
);
-- Table lama tiada lajur id dan title mungkin tiada nilai lalai
alter table public.site_content add column if not exists id bigint generated always as identity;
alter table public.site_content add column if not exists title text not null default '';
alter table public.site_content alter column title set default '';
alter table public.site_content add column if not exists updated_at timestamptz not null default now();
alter table public.site_content add column if not exists updated_by uuid default auth.uid();

-- ---------- 4. JADUAL KANDUNGAN ----------
create table if not exists public.staff (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 120),
  position text not null check (char_length(position) between 1 and 120),
  image_url text,
  image_path text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- Kumpulan guru/staf (ditambah Fasa 2.1)
alter table public.staff add column if not exists category text not null default 'Guru';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'staff_category_check') then
    alter table public.staff add constraint staff_category_check check (category in ('Pentadbir','Guru','Staf Sokongan'));
  end if;
end $$;

create table if not exists public.news (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null check (char_length(title) between 5 and 150),
  excerpt text check (excerpt is null or char_length(excerpt) <= 300),
  body text,
  category text not null default 'Pengumuman'
    check (category in ('Pengumuman','Akademik','Kokurikulum','Sukan','Pencapaian','Lain-lain')),
  image_url text,
  image_path text,
  image_alt text,
  date date not null default current_date,
  status text not null default 'draft' check (status in ('draft','published')),
  is_pinned boolean not null default false,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists news_status_date on public.news (status, date desc);

create table if not exists public.activities (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 3 and 150),
  description text check (description is null or char_length(description) <= 500),
  category text not null default 'Lain-lain',
  date date not null default current_date,
  image_url text,
  image_path text,
  image_alt text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists activities_status_date on public.activities (status, date desc);

create table if not exists public.gallery (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 150),
  category text not null default 'Acara',
  image_url text not null,
  image_path text,
  image_alt text,
  sort_order int not null default 0,
  status text not null default 'published' check (status in ('draft','published')),
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.calendar_events (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 3 and 150),
  start_date date not null,
  end_date date,
  category text not null default 'Program'
    check (category in ('Akademik','Cuti','Kokurikulum','Peperiksaan','Program')),
  description text check (description is null or char_length(description) <= 300),
  status text not null default 'published' check (status in ('draft','published')),
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);

create table if not exists public.contact_messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text check (phone is null or char_length(phone) <= 20),
  subject text not null check (char_length(subject) between 2 and 150),
  message text not null check (char_length(message) between 10 and 2000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Trigger updated_at
do $$
declare t text;
begin
  foreach t in array array['site_content','news','activities','gallery','calendar_events'] loop
    execute format('drop trigger if exists touch_%1$s on public.%1$I', t);
    execute format('create trigger touch_%1$s before update on public.%1$I for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------- 5. ROW LEVEL SECURITY ----------
-- Buang SEMUA policy lama pada jadual-jadual ini (termasuk policy lama site_content
-- yang mungkin terlalu terbuka), kemudian cipta semula.
do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies
           where schemaname = 'public'
             and tablename in ('profiles','site_content','staff','news','activities',
                               'gallery','calendar_events','contact_messages')
  loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.profiles enable row level security;
alter table public.site_content enable row level security;
alter table public.staff enable row level security;
alter table public.news enable row level security;
alter table public.activities enable row level security;
alter table public.gallery enable row level security;
alter table public.calendar_events enable row level security;
alter table public.contact_messages enable row level security;

-- Kebenaran asas jadual (skrip lama mungkin pernah revoke). RLS di bawah tetap mengawal baris.
grant usage on schema public to anon, authenticated;
grant select on public.site_content, public.staff, public.news, public.activities,
  public.gallery, public.calendar_events to anon, authenticated;
grant select, update, delete on public.profiles to authenticated;
grant insert, update, delete on public.site_content, public.staff, public.news,
  public.activities, public.gallery, public.calendar_events to authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- profiles
create policy "profiles baca" on public.profiles for select
  using (id = auth.uid() or public.is_super());
create policy "profiles super tulis" on public.profiles for update
  using (public.is_super()) with check (public.is_super());
create policy "profiles super padam" on public.profiles for delete
  using (public.is_super());

-- site_content & staff: awam baca, super admin tulis
create policy "sc baca" on public.site_content for select
  using (published = true or public.is_staff());
create policy "sc super insert" on public.site_content for insert with check (public.is_super());
create policy "sc super update" on public.site_content for update using (public.is_super()) with check (public.is_super());
create policy "sc super delete" on public.site_content for delete using (public.is_super());

create policy "staff baca" on public.staff for select
  using (published = true or public.is_staff());
create policy "staff super insert" on public.staff for insert with check (public.is_super());
create policy "staff super update" on public.staff for update using (public.is_super()) with check (public.is_super());
create policy "staff super delete" on public.staff for delete using (public.is_super());

-- news / activities / gallery / calendar_events: awam baca yang terbit, staf urus
do $$
declare t text;
begin
  foreach t in array array['news','activities','gallery','calendar_events'] loop
    execute format('create policy "%1$s baca" on public.%1$I for select using (status = ''published'' or public.is_staff())', t);
    execute format('create policy "%1$s staf insert" on public.%1$I for insert with check (public.is_staff())', t);
    execute format('create policy "%1$s staf update" on public.%1$I for update using (public.is_staff()) with check (public.is_staff())', t);
    execute format('create policy "%1$s staf delete" on public.%1$I for delete using (public.is_staff())', t);
  end loop;
end $$;

-- contact_messages: sesiapa boleh hantar, hanya super admin baca
create policy "mesej hantar" on public.contact_messages for insert
  to anon, authenticated with check (is_read = false);
create policy "mesej super baca" on public.contact_messages for select using (public.is_super());
create policy "mesej super update" on public.contact_messages for update using (public.is_super());
create policy "mesej super delete" on public.contact_messages for delete using (public.is_super());

-- ---------- 6. STORAGE (gambar) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 2097152,
      allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "media staf upload" on storage.objects;
drop policy if exists "media staf update" on storage.objects;
drop policy if exists "media staf delete" on storage.objects;
create policy "media staf upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_staff());
create policy "media staf update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_staff());
create policy "media staf delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_staff());

-- ---------- 7. DATA AWAL ----------
do $$
declare
  v_profil jsonb := jsonb_build_object(
    'name','SK Taman Muhibbah',
    'code','JBA8028',
    'address','Jalan Jambu Air Saleng, Taman Muhibbah, 81400 Senai, Johor',
    'phone','07-6572851',
    'fax','',
    'email','sekolah-3772-cm2@moe-dl.edu.my',
    'slogan','Berusaha, Berjaya, Berbakti',
    'established', 2002,
    'operatingHours','Isnin – Jumaat: 7:30 pagi – 1:30 petang',
    'ppd','Pejabat Pendidikan Daerah Kulai',
    'facebook','https://www.facebook.com/sktamanmuhibbah',
    'logo_url','',
    'hero_image_url','',
    'map_embed_url','',
    'intro','Sekolah kebangsaan di Kulai, Johor yang komited melahirkan murid cemerlang, berakhlak mulia dan berdaya saing.'
  );
  v_vm jsonb := jsonb_build_object(
    'vision','Melahirkan murid yang cemerlang, berakhlak mulia dan berdaya saing tinggi.',
    'mission', jsonb_build_array(
      'Menyediakan persekitaran pembelajaran yang kondusif dan mesra',
      'Melaksanakan pengajaran dan pembelajaran yang berkualiti',
      'Memupuk nilai murni dan sahsiah terpuji dalam kalangan murid',
      'Menggalakkan penglibatan ibu bapa dan komuniti dalam pendidikan',
      'Mengembangkan bakat dan potensi murid melalui aktiviti kokurikulum'),
    'objectives', jsonb_build_array(
      'Meningkatkan pencapaian akademik murid',
      'Membangunkan kemahiran abad ke-21',
      'Memperkasa budaya membaca',
      'Menyuburkan kemenjadian murid melalui kokurikulum')
  );
begin
  -- profil: jika rekod lama masih draf (belum diisi), ganti dengan data sekolah dan terbitkan
  insert into public.site_content (slug, title, content, published)
  values ('profil', 'Profil Sekolah', v_profil, true)
  on conflict (slug) do update
    set content = excluded.content, published = true
    where public.site_content.published = false;

  insert into public.site_content (slug, title, content, published)
  values ('visi_misi', 'Visi dan Misi', v_vm, true)
  on conflict (slug) do nothing;

  -- statistik: kekalkan nilai sedia ada, hanya pastikan diterbitkan
  insert into public.site_content (slug, title, content, published)
  values ('statistik', 'Statistik Sekolah', '{"murid":0,"guru":0,"kelas":0,"tahun":2026}'::jsonb, true)
  on conflict (slug) do update set published = true;
end $$;

-- SIAP. Jalankan juga supabase/keselamatan.sql (had borang hubungi).
-- Langkah seterusnya: lihat PANDUAN.md, Langkah 3 (jadikan akaun anda Super Admin).
