import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, Newspaper, Trophy, Image as Images, CalendarDays, GraduationCap, School, Mail, Users, LogOut, ExternalLink, MoreHorizontal, X,
} from 'lucide-react';
import { useAuth } from './auth';
import Logo from '../components/Logo';

const MENU = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/berita', label: 'Berita', icon: Newspaper },
  { to: '/admin/aktiviti', label: 'Aktiviti', icon: Trophy },
  { to: '/admin/galeri', label: 'Galeri', icon: Images },
  { to: '/admin/takwim', label: 'Takwim', icon: CalendarDays },
  { to: '/admin/guru', label: 'Guru & Staf', icon: GraduationCap, superOnly: true },
  { to: '/admin/profil', label: 'Profil Sekolah', icon: School, superOnly: true },
  { to: '/admin/mesej', label: 'Peti Mesej', icon: Mail, superOnly: true },
  { to: '/admin/pengguna', label: 'Pengguna', icon: Users, superOnly: true },
];

const linkCls = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
    isActive ? 'bg-primary-tint text-primary' : 'text-muted hover:bg-surface hover:text-ink'
  }`;

export default function Layout() {
  const { profile, isSuper, signOut } = useAuth();
  const [more, setMore] = useState(false);
  const items = MENU.filter((m) => !m.superOnly || isSuper);
  const bottom = items.slice(0, 4);
  const rest = items.slice(4);

  return (
    <div className="min-h-screen bg-surface">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 flex-col bg-white border-r border-line">
        <div className="flex items-center gap-3 px-5 h-16 border-b border-line">
          <Logo size={34} name="SKTM" />
          <div className="leading-tight">
            <p className="font-display font-bold text-sm">Panel Admin</p>
            <p className="text-xs text-muted">SK Taman Muhibbah</p>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkCls}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-line space-y-1">
          <a href="#/" target="_blank" rel="noreferrer" className={linkCls({ isActive: false })}>
            <ExternalLink size={18} /> Lihat laman
          </a>
          <button onClick={signOut} className={`${linkCls({ isActive: false })} w-full`}>
            <LogOut size={18} /> Log keluar
          </button>
          <p className="px-3 pt-2 text-xs text-muted truncate">
            {profile?.email} · {isSuper ? 'Super Admin' : 'Editor'}
          </p>
        </div>
      </aside>

      {/* Header mobile */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-white border-b border-line flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Logo size={28} name="SKTM" />
          <span className="font-display font-bold text-sm">Panel Admin</span>
        </div>
        <a href="#/" target="_blank" rel="noreferrer" className="text-sm text-primary flex items-center gap-1">
          Lihat laman <ExternalLink size={14} />
        </a>
      </header>

      <main className="lg:pl-60 pb-24 lg:pb-10">
        <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>

      {/* Bottom nav mobile */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-line grid grid-cols-5">
        {bottom.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `flex flex-col items-center justify-center gap-1 py-2 text-[11px] ${isActive ? 'text-primary' : 'text-muted'}`}
          >
            <Icon size={20} /> {label}
          </NavLink>
        ))}
        <button onClick={() => setMore(true)} className="flex flex-col items-center justify-center gap-1 py-2 text-[11px] text-muted">
          <MoreHorizontal size={20} /> Lagi
        </button>
      </nav>

      {more && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/40" onClick={() => setMore(false)}>
          <div className="absolute bottom-0 inset-x-0 bg-white rounded-t-2xl p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <p className="font-semibold">Menu</p>
              <button onClick={() => setMore(false)} className="p-2" aria-label="Tutup"><X size={20} /></button>
            </div>
            <div className="space-y-1">
              {rest.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={linkCls} onClick={() => setMore(false)}>
                  <Icon size={18} /> {label}
                </NavLink>
              ))}
              <button onClick={signOut} className={`${linkCls({ isActive: false })} w-full`}>
                <LogOut size={18} /> Log keluar
              </button>
            </div>
            <p className="mt-3 text-xs text-muted">{profile?.email} · {isSuper ? 'Super Admin' : 'Editor'}</p>
          </div>
        </div>
      )}
    </div>
  );
}
