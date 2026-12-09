// Edge Function: jemput guru/staf baharu dari panel admin.
// service_role key hanya wujud di pelayan Supabase (env automatik), tidak sesekali di laman web.
// Hanya Super Admin yang aktif boleh memanggil fungsi ini.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SITE_URL = 'https://sktamanmuhibbah.github.io/';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply(405, { error: 'Kaedah tidak dibenarkan.' });

  const url = Deno.env.get('SUPABASE_URL')!;
  const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  // 1. Kenal pasti pemanggil dari token log masuknya
  const authHeader = req.headers.get('Authorization') ?? '';
  const caller = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
  const { data: who, error: whoErr } = await caller.auth.getUser();
  if (whoErr || !who?.user) return reply(401, { error: 'Sila log masuk semula.' });

  const admin = createClient(url, service, { auth: { persistSession: false } });

  // 2. Pastikan pemanggil Super Admin yang aktif
  const { data: me } = await admin.from('profiles').select('role, is_active').eq('id', who.user.id).maybeSingle();
  if (!me || me.role !== 'super_admin' || !me.is_active) {
    return reply(403, { error: 'Hanya Super Admin boleh menjemput pengguna.' });
  }

  // 3. Semak input
  let body: { email?: string; full_name?: string; role?: string };
  try {
    body = await req.json();
  } catch {
    return reply(400, { error: 'Data tidak sah.' });
  }
  const email = String(body.email ?? '').trim().toLowerCase();
  const fullName = String(body.full_name ?? '').trim().slice(0, 120);
  const role = body.role === 'super_admin' ? 'super_admin' : 'editor';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return reply(400, { error: 'Alamat e-mel tidak sah.' });
  }

  // 4. Hantar e-mel jemputan
  const { data: invited, error: invErr } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo: SITE_URL });
  if (invErr) {
    const msg = /already been registered|already exists/i.test(invErr.message)
      ? 'E-mel ini sudah berdaftar.'
      : `Jemputan gagal: ${invErr.message}`;
    return reply(400, { error: msg });
  }

  // 5. Isi nama dan peranan (baris profil dicipta oleh trigger on_auth_user_created)
  const id = invited.user?.id;
  if (id) {
    await admin.from('profiles').upsert({ id, email, full_name: fullName, role, is_active: true }, { onConflict: 'id' });
  }

  return reply(200, { ok: true, email });
});
