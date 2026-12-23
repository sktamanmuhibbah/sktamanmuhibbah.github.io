-- =====================================================================
-- PENGUKUHAN KESELAMATAN: Portal SK Taman Muhibbah
-- Cara guna: Supabase Dashboard -> SQL Editor -> New query -> tampal SEMUA
-- kandungan fail ini -> Run. Selamat dijalankan semula. Tidak memadam data.
-- Jalankan selepas setup.sql.
-- =====================================================================

-- ---------- 1. AKAUN BAHARU TIDAK AKTIF SECARA AUTOMATIK ----------
-- Sebelum ini setiap akaun baharu terus menjadi Editor aktif. Jika pendaftaran
-- awam terbuka, orang luar boleh mendaftar dan menyunting berita.
-- Kini akaun hanya aktif selepas dijemput melalui menu Pengguna, atau ditanda
-- "Aktif" oleh Super Admin. Akaun sedia ada tidak berubah.
alter table public.profiles alter column is_active set default false;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, is_active) values (new.id, new.email, false)
  on conflict (id) do nothing;
  return new;
end $$;

-- ---------- 2. HAD BORANG HUBUNGI ----------
-- Borang terbuka kepada umum. Tanpa had, satu skrip boleh memenuhkan database.
-- Had: 3 mesej sejam bagi satu e-mel, 40 mesej sejam bagi seluruh laman.
create or replace function public.had_mesej()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  -- satu demi satu, supaya permintaan serentak tidak melepasi had
  perform pg_advisory_xact_lock(hashtext('had_mesej'));
  new.created_at := now();
  if (select count(*) from public.contact_messages
      where created_at > now() - interval '1 hour' and lower(email) = lower(new.email)) >= 3
     or (select count(*) from public.contact_messages
      where created_at > now() - interval '1 hour') >= 40 then
    raise exception 'Terlalu banyak mesej. Cuba lagi sebentar.' using errcode = 'P0001';
  end if;
  return new;
end $$;

revoke execute on function public.had_mesej() from public, anon, authenticated;

create index if not exists contact_messages_created_at on public.contact_messages (created_at desc);

drop trigger if exists had_mesej on public.contact_messages;
create trigger had_mesej before insert on public.contact_messages
  for each row execute function public.had_mesej();

-- ---------- 3. SEMAKAN (baca sahaja) ----------
-- Senarai akaun yang boleh masuk panel admin. Nyahaktifkan nama yang tidak dikenali.
select email, full_name, role, is_active, created_at
from public.profiles order by is_active desc, role desc, created_at;
