import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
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

  if (!rows) return <Loader2 className="animate-spin text-muted" />;

  return (
    <div>
      <PageHeader title="Pengguna" sub="Akaun yang boleh log masuk ke panel ini." />

      <div className="mb-6 rounded-xl bg-primary-tint p-4 text-sm text-ink">
        <p className="font-semibold">Cara tambah guru baharu</p>
        <ol className="list-decimal pl-5 mt-2 space-y-1 text-muted">
          <li>Buka Supabase Dashboard → Authentication → Users → <strong>Add user → Send invitation</strong>.</li>
          <li>Masukkan e-mel guru. Guru akan terima e-mel dan set kata laluan sendiri.</li>
          <li>Guru akan muncul di senarai ini sebagai Editor. Refresh halaman jika belum nampak.</li>
        </ol>
      </div>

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
