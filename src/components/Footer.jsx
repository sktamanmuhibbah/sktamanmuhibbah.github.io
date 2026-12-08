import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Facebook, Lock } from 'lucide-react';
import { useSite } from '../lib/data';
import { safeHttpUrl, scrollToId } from '../lib/format';
import Logo from './Logo';

const links = [
  { label: 'Profil Sekolah', id: 'about' },
  { label: 'Berita', id: 'news' },
  { label: 'Aktiviti', id: 'activities' },
  { label: 'Galeri', id: 'gallery' },
  { label: 'Takwim', id: 'calendar' },
  { label: 'Hubungi', id: 'contact' },
];

const Footer = () => {
  const { profil } = useSite();
  const location = useLocation();
  const navigate = useNavigate();
  const fb = safeHttpUrl(profil.facebook);

  const go = (id) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => scrollToId(id), 120);
    } else scrollToId(id);
  };

  return (
    <footer className="bg-ink text-white/80">
      <div className="container-x py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3">
            <Logo url={profil.logo_url} name={profil.name} size={44} light />
            <div>
              <p className="font-display font-bold text-white">{profil.name}</p>
              <p className="text-xs">Kod sekolah {profil.code}</p>
            </div>
          </div>
          <p className="mt-4 text-sm max-w-sm">{profil.address}</p>
          <p className="mt-2 text-sm">
            {profil.phone} · {profil.email}
          </p>
          {fb && (
            <a href={fb} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm text-white hover:text-amber-300">
              <Facebook size={18} /> Facebook rasmi
            </a>
          )}
        </div>

        <div>
          <p className="font-semibold text-white mb-3">Pautan pantas</p>
          <ul className="space-y-2 text-sm">
            {links.map((l) => (
              <li key={l.id}>
                <button onClick={() => go(l.id)} className="hover:text-white">{l.label}</button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-semibold text-white mb-3">Pautan rasmi</p>
          <ul className="space-y-2 text-sm">
            <li><a href="https://www.moe.gov.my" target="_blank" rel="noopener noreferrer" className="hover:text-white">Kementerian Pendidikan Malaysia</a></li>
            <li><a href="https://jpnjohor.moe.gov.my" target="_blank" rel="noopener noreferrer" className="hover:text-white">JPN Johor</a></li>
            <li><span>{profil.ppd}</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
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
