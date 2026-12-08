import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { usePublishedList } from '../lib/data';
import { formatDate } from '../lib/format';
import SectionHeading from './SectionHeading';
import ImageBox from './ImageBox';

const News = () => {
  const { rows, loading } = usePublishedList('news', { order: 'date', limit: 30 });
  const [showAll, setShowAll] = useState(false);
  if (!loading && rows.length === 0) return null;
  const list = showAll ? rows : rows.slice(0, 3);

  return (
    <section id="news" className="section bg-surface">
      <div className="container-x">
        <SectionHeading
          eyebrow="Berita & Pengumuman"
          title="Terkini dari sekolah"
          action={
            rows.length > 3 && (
              <button onClick={() => setShowAll((v) => !v)} className="btn-secondary">
                {showAll ? 'Tunjuk kurang' : `Lihat semua (${rows.length})`}
              </button>
            )
          }
        />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-fx="stagger">
          {loading
            ? [0, 1, 2].map((i) => <div key={i} className="card h-80 animate-pulse bg-white" />)
            : list.map((n) => (
                <Link key={n.id} to={`/berita/${n.slug}`} className="card group flex flex-col">
                  <ImageBox src={n.image_url} alt={n.image_alt || n.title} />
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="badge bg-primary-tint text-primary">{n.category}</span>
                      <span className="text-muted">{formatDate(n.date)}</span>
                    </div>
                    <h3 className="mt-3 font-semibold text-lg text-ink leading-snug line-clamp-2 group-hover:text-primary">
                      {n.title}
                    </h3>
                    {n.excerpt && <p className="mt-2 text-sm text-muted line-clamp-3">{n.excerpt}</p>}
                    <span className="mt-auto pt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                      Baca lanjut <ArrowRight size={16} />
                    </span>
                  </div>
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
};

export default News;
