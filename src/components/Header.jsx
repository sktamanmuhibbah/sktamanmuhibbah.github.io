import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSite } from '../lib/data';
import { scrollToId } from '../lib/format';
import Logo from './Logo';

const navItems = [
  { label: 'Utama', id: 'hero' },
  { label: 'Profil', id: 'about' },
  { label: 'Guru', id: 'teachers' },
  { label: 'Berita', id: 'news' },
  { label: 'Aktiviti', id: 'activities' },
  { label: 'Galeri', id: 'gallery' },
  { label: 'Takwim', id: 'calendar' },
  { label: 'Hubungi', id: 'contact' },
];

const Header = () => {
  const { profil } = useSite();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (id) => {
    setOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => scrollToId(id), 120);
    } else {
      scrollToId(id);
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 bg-white/95 backdrop-blur transition-shadow ${
        scrolled ? 'shadow-sm border-b border-line' : ''
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between">
        <button onClick={() => go('hero')} className="flex items-center gap-3 text-left">
          <Logo url={profil.logo_url} name={profil.name} size={40} />
          <span className="leading-tight">
            <span className="block font-display font-bold text-ink text-[15px] md:text-base">{profil.name}</span>
            <span className="block text-xs text-muted">{profil.slogan}</span>
          </span>
        </button>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Navigasi utama">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-muted hover:text-primary hover:bg-primary-tint transition-colors"
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden p-2 rounded-lg text-ink hover:bg-surface"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={open}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
      {open && (
        <motion.nav
          key="mnav"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="lg:hidden overflow-hidden border-t border-line bg-white"
          aria-label="Navigasi mudah alih"
        >
          <div className="container-x py-2">
            {navItems.map((item, i) => (
              <motion.button
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * i }}
                key={item.id}
                onClick={() => go(item.id)}
                className="block w-full text-left px-3 py-3 rounded-lg text-ink font-medium hover:bg-primary-tint"
              >
                {item.label}
              </motion.button>
            ))}
          </div>
        </motion.nav>
      )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
