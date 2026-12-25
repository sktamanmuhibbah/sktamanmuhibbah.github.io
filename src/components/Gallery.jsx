import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePublishedList } from '../lib/data';
import { safeHttpUrl } from '../lib/format';

// Page Galeri (/#/galeri): semua gambar yang diterbitkan melalui panel admin
const Gallery = () => {
  const { rows, loading } = usePublishedList('gallery', { order: 'sort_order', ascending: true, limit: 500 });
  const [cat, setCat] = useState('Semua');
  const [idx, setIdx] = useState(null);

  const categories = ['Semua', ...new Set(rows.map((r) => r.category))];
  const filtered = cat === 'Semua' ? rows : rows.filter((r) => r.category === cat);
  const current = idx !== null ? filtered[idx] : null;

  useEffect(() => {
    if (idx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIdx(null);
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % filtered.length);
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + filtered.length) % filtered.length);
    };
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop(); // Lenis masih menggerakkan laman walaupun overflow disekat
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.__lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [idx, filtered.length]);

  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
    document.title = 'Galeri | SK Taman Muhibbah';
    return () => {
      document.title = 'SK Taman Muhibbah | Portal Rasmi';
    };
  }, []);

  return (
    <main className="min-h-[70vh] bg-white pt-16">
      <div className="container-x pb-16 pt-8 md:pb-24 md:pt-12">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-royal hover:underline">
          <ArrowLeft size={16} /> Kembali ke laman utama
        </Link>
        <h1 className="mb-8 mt-6 font-serif text-[34px] font-semibold leading-[1.06] tracking-[-0.01em] text-ink md:mb-10 md:text-[56px]">Galeri sekolah</h1>

        {categories.length > 2 && (
          <div className="flex flex-wrap gap-2 mb-8" role="tablist">
            {categories.map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={cat === c}
                onClick={() => setCat(c)}
                className={`min-h-[40px] px-[18px] rounded-full text-sm font-medium border transition-colors duration-300 ${
                  cat === c ? 'bg-royal text-white border-royal' : 'bg-white text-muted border-line hover:border-royal hover:text-royal'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* Masonry: lajur CSS, gambar ikut tinggi asal */}
        <div className="columns-2 md:columns-3 gap-3 md:gap-4" data-fx="stagger">
          {filtered.map((g, i) => (
            <button
              key={g.id}
              onClick={() => setIdx(i)}
              className="group relative mb-3 md:mb-4 block w-full break-inside-avoid overflow-hidden rounded-2xl bg-lavender"
              aria-label={`Buka gambar: ${g.title}`}
            >
              <img src={safeHttpUrl(g.image_url)} alt={g.image_alt || g.title} loading="lazy" className="img-zoom block w-full h-auto min-h-[120px] object-cover" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-royal-deep/85 to-transparent px-3 pb-3 pt-10 text-left text-white text-xs md:text-sm font-medium opacity-100 md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-focus-visible:opacity-100 md:group-focus-visible:translate-y-0 transition-all duration-300">
                {g.category && <span className="block text-[11px] md:text-xs text-gold-light">{g.category}</span>}
                {g.title}
              </span>
            </button>
          ))}
        </div>

        {loading && <div className="h-64 animate-pulse rounded-[20px] bg-mist" />}
        {!loading && rows.length === 0 && <p className="text-muted">Belum ada gambar buat masa ini.</p>}
      </div>

      {current && (
        <div className="fixed inset-0 z-50 bg-royal-deep/95 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setIdx(null)} role="dialog" aria-modal="true">
          <button className="absolute top-4 right-4 p-3 rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20" aria-label="Tutup" onClick={() => setIdx(null)}>
            <X size={22} />
          </button>
          {filtered.length > 1 && (
            <>
              <button
                className="absolute left-2 md:left-6 p-3 rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
                aria-label="Sebelum"
                onClick={(e) => {
                  e.stopPropagation();
                  setIdx((i) => (i - 1 + filtered.length) % filtered.length);
                }}
              >
                <ChevronLeft size={24} />
              </button>
              <button
                className="absolute right-2 md:right-6 p-3 rounded-full border border-white/25 bg-white/10 text-white hover:bg-white/20"
                aria-label="Seterusnya"
                onClick={(e) => {
                  e.stopPropagation();
                  setIdx((i) => (i + 1) % filtered.length);
                }}
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}
          <figure className="max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <img src={safeHttpUrl(current.image_url)} alt={current.image_alt || current.title} className="max-h-[80vh] w-auto mx-auto rounded-2xl shadow-2xl" />
            <figcaption className="mt-3 text-center text-white/90 text-sm">
              <span className="text-gold mr-2 font-semibold">{current.category}</span>
              {current.title}
            </figcaption>
          </figure>
        </div>
      )}
    </main>
  );
};

export default Gallery;
