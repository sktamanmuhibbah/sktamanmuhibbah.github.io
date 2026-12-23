import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Facebook, Lock } from 'lucide-react';
import { useSite } from '../lib/data';
import { safeHttpUrl, scrollToId, tiktokHandle } from '../lib/format';
import Logo from './Logo';
import TikTokIcon from './TikTokIcon';

const links = [
  { label: 'Profil Sekolah', id: 'about' },
  { label: 'Berita', id: 'news' },
  { label: 'Aktiviti', id: 'activities' },
  { label: 'Galeri', to: '/galeri' },
  { label: 'Takwim', id: 'calendar' },
  { label: 'Kenali SKTM', to: '/kenali-sktm' },
  { label: 'Hubungi', id: 'contact' },
];

const Footer = () => {
  const { profil } = useSite();
  const location = useLocation();
  const navigate = useNavigate();
  const fb = safeHttpUrl(profil.facebook);
  const tiktok = tiktokHandle(profil.tiktok);

  const go = (id, to) => {
    if (to) {
      navigate(to);
      return;
    }
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => scrollToId(id), 120);
    } else scrollToId(id);
  };

  return (
    <footer className="relative text-white/80 bg-[radial-gradient(70%_120%_at_0%_0%,rgba(201,162,39,.16),transparent_60%),linear-gradient(160deg,#3B0F7A_0%,#1C0A3A_70%)]">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-gold to-transparent" />
      <div className="container-x pt-16 pb-12 md:pt-[72px] grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-white p-1"><Logo url={profil.logo_url} name={profil.name} size={44} light /></span>
            <div>
              <p className="font-serif text-xl font-semibold text-white">{profil.name}</p>
              <p className="text-xs text-gold-light">Kod sekolah {profil.code}</p>
            </div>
          </div>
          <p className="mt-5 text-[15px] max-w-sm">{profil.address}</p>
          <p className="mt-2 text-[15px]">
            {profil.phone} · {profil.email}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {fb && (
              <a href={fb} target="_blank" rel="noopener noreferrer" className="btn-glass min-h-[42px] text-sm">
                <Facebook size={18} /> Facebook rasmi
              </a>
            )}
            {tiktok && (
              <a href={`https://www.tiktok.com/@${tiktok}`} target="_blank" rel="noopener noreferrer" className="btn-glass min-h-[42px] text-sm">
                <TikTokIcon size={18} /> TikTok
              </a>
            )}
          </div>
        </div>

        <div>
          <p className="font-semibold text-white mb-4">Pautan pantas</p>
          <ul className="space-y-2.5 text-[15px]">
            {links.map((l) => (
              <li key={l.label}>
                <button onClick={() => go(l.id, l.to)} className="transition-colors hover:text-gold-light">{l.label}</button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-semibold text-white mb-4">Pautan rasmi</p>
          <ul className="space-y-2.5 text-[15px]">
            <li><a href="https://www.moe.gov.my" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold-light">Kementerian Pendidikan Malaysia</a></li>
            <li><a href="https://jpnjohor.moe.gov.my" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold-light">JPN Johor</a></li>
            <li><span>{profil.ppd}</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/[.12]">
        <div className="container-x py-5 flex flex-col sm:flex-row gap-3 justify-between items-center text-xs">
          <p>© {new Date().getFullYear()} {profil.name}. {profil.slogan}.</p>
          <Link to="/admin" className="inline-flex items-center gap-1.5 hover:text-white">
            <Lock size={12} /> Log masuk staf
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
