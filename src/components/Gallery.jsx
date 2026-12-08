import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePublishedList } from '../lib/data';
import { safeHttpUrl } from '../lib/format';
import SectionHeading from './SectionHeading';

const Gallery = () => {
  const { rows, loading } = usePublishedList('gallery', { order: 'sort_order', ascending: true, limit: 100 });
  const [cat, setCat] = useState('Semua');
  const [idx, setIdx] = useState(null);
  const [showAll, setShowAll] = useState(false);

  const categories = ['Semua', ...new Set(rows.map((r) => r.category))];
  const filtered = cat === 'Semua' ? rows : rows.filter((r) => r.category === cat);
  const visible = showAll ? filtered : filtered.slice(0, 8);
  const current = idx !== null ? filtered[idx] : null;

  useEffect(() => {
    if (idx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIdx(null);
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % filtered.length);
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + filtered.length) % filtered.length);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [idx, filtered.length]);

  if (!loading && rows.length === 0) return null;

  return (
    <section id="gallery" className="section bg-surface">
      <div className="container-x">
        <SectionHeading eyebrow="Galeri" title="Detik di sekolah" />

        {categories.length > 2 && (
          <div className="flex flex-wrap gap-2 mb-8" role="tablist">
            {categories.map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={cat === c}
                onClick={() => {
                  setCat(c);
                  setShowAll(false);
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                  cat === c ? 'bg-primary text-white border-primary' : 'bg-white text-muted border-line hover:border-primary'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4" data-fx="stagger">
          {visible.map((g, i) => (
            <button
              key={g.id}
              onClick={() => setIdx(i)}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-primary-tint"
              aria-label={`Buka gambar: ${g.title}`}
            >
              <img src={safeHttpUrl(g.image_url)} alt={g.image_alt || g.title} loading="lazy" className="w-full h-full object-cover" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-left text-white text-xs md:text-sm font-medium opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                {g.title}
              </span>
            </button>
          ))}
        </div>

        {filtered.length > 8 && (
          <div className="mt-8 text-center">
            <button onClick={() => setShowAll((v) => !v)} className="btn-secondary">
              {showAll ? 'Tunjuk kurang' : `Lihat semua (${filtered.length})`}
            </button>
          </div>
        )}
      </div>

      {current && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setIdx(null)} role="dialog" aria-modal="true">
          <button className="absolute top-4 right-4 p-3 rounded-full bg-white/10 text-white" aria-label="Tutup" onClick={() => setIdx(null)}>
            <X size={22} />
          </button>
          {filtered.length > 1 && (
            <>
              <button
                className="absolute left-2 md:left-6 p-3 rounded-full bg-white/10 text-white"
                aria-label="Sebelum"
                onClick={(e) => {
                  e.stopPropagation();
                  setIdx((i) => (i - 1 + filtered.length) % filtered.length);
                }}
              >
                <ChevronLeft size={24} />
              </button>
              <button
                className="absolute right-2 md:right-6 p-3 rounded-full bg-white/10 text-white"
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
            <img src={safeHttpUrl(current.image_url)} alt={current.image_alt || current.title} className="max-h-[80vh] w-auto mx-auto rounded-lg" />
            <figcaption className="mt-3 text-center text-white/90 text-sm">
              <span className="text-amber-300 mr-2">{current.category}</span>
              {current.title}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
};

export default Gallery;
