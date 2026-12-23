import { useEffect, useState } from 'react';
import { Menu, X, ChevronRight } from 'lucide-react';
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
  { label: 'Galeri', to: '/galeri' },
  { label: 'Takwim', id: 'calendar' },
  { label: 'Kenali SKTM', to: '/kenali-sktm' },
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

  const go = (id, to) => {
    setOpen(false);
    if (to) {
      navigate(to);
      return;
    }
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => scrollToId(id), 120);
    } else {
      scrollToId(id);
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 bg-white/85 backdrop-blur-xl backdrop-saturate-150 border-b transition-[box-shadow,border-color] duration-300 ${
        scrolled ? 'border-line shadow-[0_8px_24px_-16px_rgba(28,10,58,.25)]' : 'border-transparent'
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <button onClick={() => go('hero')} className="flex items-center gap-3 text-left">
          <Logo url={profil.logo_url} name={profil.name} size={42} />
          <span className="leading-tight">
            <span className="block font-serif font-semibold text-royal-deep text-[15px] md:text-[17px]">{profil.name}</span>
            <span className="block text-xs font-medium text-gold-text">{profil.slogan}</span>
          </span>
        </button>

        <nav className="hidden lg:flex items-center gap-0.5" aria-label="Navigasi utama">
          {navItems.slice(0, -1).map((item) => (
            <button
              key={item.label}
              onClick={() => go(item.id, item.to)}
              className="group relative px-3 py-2 rounded-lg text-sm font-medium text-muted hover:text-royal transition-colors"
            >
              {item.label}
              <span className="absolute left-3 right-3 bottom-1 h-0.5 rounded-full bg-gold origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100" />
            </button>
          ))}
          <button onClick={() => go('contact')} className="btn-royal ml-2 min-h-[40px] px-[18px] text-sm">
            Hubungi
          </button>
        </nav>

        <button
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-line bg-white text-ink"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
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
                key={item.label}
                onClick={() => go(item.id, item.to)}
                className="flex w-full items-center justify-between px-1 py-3.5 border-b border-mist last:border-0 text-left text-ink font-medium hover:text-royal"
              >
                {item.label}
                <ChevronRight size={18} className="text-gold" />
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
