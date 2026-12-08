import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, Trophy, Image as Images, CalendarDays, Mail, Plus } from 'lucide-react';
import { supabase } from '../supabase';
import { useAuth } from './auth';

const count = async (table, filter) => {
  let q = supabase.from(table).select('id', { count: 'exact', head: true });
  if (filter) q = filter(q);
  const { count: c } = await q;
  return c ?? 0;
};

export default function Dashboard() {
  const { profile, isSuper } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      const [news, drafts, acts, gal, cal, msgs] = await Promise.all([
        count('news'),
        count('news', (q) => q.eq('status', 'draft')),
        count('activities'),
        count('gallery'),
        count('calendar_events'),
        isSuper ? count('contact_messages', (q) => q.eq('is_read', false)) : Promise.resolve(0),
      ]);
      setStats({ news, drafts, acts, gal, cal, msgs });
    })();
  }, [isSuper]);

  const cards = [
    { to: '/admin/berita', label: 'Berita', icon: Newspaper, value: stats?.news, extra: stats?.drafts ? `${stats.drafts} draf` : null },
    { to: '/admin/aktiviti', label: 'Aktiviti', icon: Trophy, value: stats?.acts },
    { to: '/admin/galeri', label: 'Gambar galeri', icon: Images, value: stats?.gal },
    { to: '/admin/takwim', label: 'Acara takwim', icon: CalendarDays, value: stats?.cal },
  ];
  if (isSuper) cards.push({ to: '/admin/mesej', label: 'Mesej belum dibaca', icon: Mail, value: stats?.msgs });

  const name = profile?.full_name || profile?.email?.split('@')[0] || '';

  return (
    <div>
      <h1 className="text-2xl font-bold">Selamat datang{name ? `, ${name}` : ''}</h1>
      <p className="text-sm text-muted mt-1">Apa yang anda simpan di sini terus dipaparkan di laman sekolah.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link to="/admin/berita" state={{ create: true }} className="btn-primary"><Plus size={18} /> Berita baharu</Link>
        <Link to="/admin/galeri" className="btn-secondary"><Images size={18} /> Muat naik gambar</Link>
      </div>

      <div className="mt-8 grid grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ to, label, icon: Icon, value, extra }) => (
          <Link key={to} to={to} className="bg-white rounded-xl border border-line p-5 hover:border-primary transition-colors">
            <Icon size={20} className="text-primary" />
            <p className="mt-3 font-display text-3xl font-bold">{value ?? '–'}</p>
            <p className="text-sm text-muted">{label}</p>
            {extra && <p className="text-xs text-warning mt-1">{extra}</p>}
          </Link>
        ))}
      </div>

      <div className="mt-8 rounded-xl bg-white border border-line p-5 text-sm text-muted">
        <p className="font-semibold text-ink mb-2">Panduan ringkas</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Status <strong>Draf</strong> tidak dipaparkan kepada orang awam. Tukar ke <strong>Terbit</strong> bila sedia.</li>
          <li>Gambar dari telefon akan dikecilkan secara automatik.</li>
          <li>Jangan muat naik gambar murid tanpa kebenaran ibu bapa.</li>
        </ul>
      </div>
    </div>
  );
}
