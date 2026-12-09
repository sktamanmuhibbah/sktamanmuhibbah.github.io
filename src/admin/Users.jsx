import { useEffect, useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { supabase } from '../supabase';
import { useAuth } from './auth';
import { PageHeader, useToast } from './ui';
import { errorMessage } from './upload';

export default function Users() {
  const toast = useToast();
  const { profile: me } = useAuth();
  const [rows, setRows] = useState(null);

  const load = async () => {
    const { data, error } = await supabase.from('profiles').select('*').order('created_at');
    if (error) toast(errorMessage(error), 'error');
    setRows(data || []);
  };
  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const update = async (id, patch) => {
    const { error } = await supabase.from('profiles').update(patch).eq('id', id);
    if (error) return toast(errorMessage(error), 'error');
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    toast('Dikemas kini.');
  };

  const [inv, setInv] = useState({ email: '', full_name: '', role: 'editor' });
  const [sending, setSending] = useState(false);

  // Jemputan melalui Edge Function "invite-user" (service_role kekal di pelayan Supabase)
  const invite = async (e) => {
    e.preventDefault();
    setSending(true);
    const { data, error } = await supabase.functions.invoke('invite-user', { body: inv });
    setSending(false);
    if (error) {
      let msg = 'Jemputan gagal. Pastikan fungsi invite-user sudah dipasang di Supabase.';
      try {
        const j = await error.context?.json();
        if (j?.error) msg = j.error;
      } catch {
        /* abaikan */
      }
      return toast(msg, 'error');
    }
    if (data?.warning) toast(data.warning, 'error');
    else toast(`Jemputan dihantar ke ${data?.email || inv.email}.`);
    setInv({ email: '', full_name: '', role: 'editor' });
    setTimeout(load, 800);
  };

  if (!rows) return <Loader2 className="animate-spin text-muted" />;

  return (
    <div>
      <PageHeader title="Pengguna" sub="Akaun yang boleh log masuk ke panel ini." />

      <form onSubmit={invite} className="mb-6 rounded-xl border border-line bg-white p-4 md:p-5">
        <p className="font-semibold">Jemput guru / staf baharu</p>
        <p className="mt-1 text-sm text-muted">Mereka akan terima e-mel jemputan dan tetapkan kata laluan sendiri.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1.4fr_1.2fr_auto]">
          <div>
            <label htmlFor="inv-email" className="label">E-mel</label>
            <input id="inv-email" type="email" required maxLength={200} className="input" value={inv.email} onChange={(e) => setInv({ ...inv, email: e.target.value })} />
          </div>
          <div>
            <label htmlFor="inv-name" className="label">Nama penuh</label>
            <input id="inv-name" maxLength={120} className="input" value={inv.full_name} onChange={(e) => setInv({ ...inv, full_name: e.target.value })} />
          </div>
          <div>
            <label htmlFor="inv-role" className="label">Peranan</label>
            <select id="inv-role" className="input" value={inv.role} onChange={(e) => setInv({ ...inv, role: e.target.value })}>
              <option value="editor">Editor</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
        </div>
        <button type="submit" className="btn-primary mt-4" disabled={sending}>
          {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          {sending ? 'Menghantar…' : 'Hantar jemputan'}
        </button>
      </form>

      <ul className="bg-white rounded-xl border border-line divide-y divide-line">
        {rows.map((u) => {
          const self = u.id === me?.id;
          return (
            <li key={u.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <input
                  className="font-medium bg-transparent w-full focus:outline-none focus:ring-2 focus:ring-primary rounded px-1 -mx-1"
                  defaultValue={u.full_name}
                  placeholder="(nama belum diisi)"
                  onBlur={(e) => e.target.value !== u.full_name && update(u.id, { full_name: e.target.value.trim() })}
                  aria-label="Nama"
                />
                <p className="text-xs text-muted truncate">{u.email}{self ? ' · anda' : ''}</p>
              </div>
              <select
                className="input sm:w-40"
                value={u.role}
                disabled={self}
                onChange={(e) => update(u.id, { role: e.target.value })}
                aria-label="Peranan"
              >
                <option value="editor">Editor</option>
                <option value="super_admin">Super Admin</option>
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="w-5 h-5 accent-primary"
                  checked={u.is_active}
                  disabled={self}
                  onChange={(e) => update(u.id, { is_active: e.target.checked })}
                />
                Aktif
              </label>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-muted">
        Editor boleh urus berita, aktiviti, galeri dan takwim. Super Admin boleh urus semua termasuk profil sekolah, mesej dan pengguna.
        Untuk padam akaun sepenuhnya, guna Supabase Dashboard → Authentication → Users.
      </p>
    </div>
  );
}
