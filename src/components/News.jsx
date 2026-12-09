import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { useState } from 'react';
import { usePublishedList } from '../lib/data';
import { formatDate } from '../lib/format';
import SectionHeading from './SectionHeading';
import ImageBox from './ImageBox';

// Susunan editorial: satu berita utama besar, berita lain dalam senarai di sebelah
const SIDE = 3;

const Featured = ({ n }) => (
  <Link to={`/berita/${n.slug}`} className="card group flex flex-col">
    <ImageBox src={n.image_url} alt={n.image_alt || n.title} ratio="aspect-[16/10]" imgClassName="img-zoom" />
    <div className="flex flex-1 flex-col p-6 md:p-7">
      <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
        <span className="chip bg-lavender text-royal">{n.category}</span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-royal">
          <Calendar size={14} /> {formatDate(n.date)}
        </span>
      </div>
      <h3 className="mt-4 text-[22px] md:text-[28px] font-semibold leading-tight text-ink transition-colors group-hover:text-royal">
        {n.title}
      </h3>
      {n.excerpt && <p className="mt-3 text-muted line-clamp-3">{n.excerpt}</p>}
      <span className="mt-auto pt-5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-royal">
        Baca lanjut <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
      </span>
    </div>
  </Link>
);

const Compact = ({ n }) => (
  <Link to={`/berita/${n.slug}`} className="card group grid grid-cols-[96px_1fr] sm:grid-cols-[110px_1fr] items-center gap-4 p-3">
    <ImageBox src={n.image_url} alt={n.image_alt || n.title} ratio="aspect-square" className="rounded-[14px]" imgClassName="img-zoom" />
    <div className="min-w-0 pr-2">
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
        <span className="chip bg-gold-soft text-gold-text">{n.category}</span>
        <span>{formatDate(n.date)}</span>
      </div>
      <h3 className="mt-2 text-[17px] font-semibold leading-snug text-ink line-clamp-2 transition-colors group-hover:text-royal">
        {n.title}
      </h3>
    </div>
  </Link>
);

const News = () => {
  const { rows, loading } = usePublishedList('news', { order: 'date', limit: 30 });
  const [showAll, setShowAll] = useState(false);
  if (!loading && rows.length === 0) return null;

  const [first, ...others] = rows;
  const side = others.slice(0, SIDE);
  const rest = showAll ? others.slice(SIDE) : [];

  return (
    <section id="news" className="section bg-white">
      <div className="container-x">
        <SectionHeading
          eyebrow="Berita & Pengumuman"
          title="Terkini dari sekolah"
          action={
            rows.length > SIDE + 1 && (
              <button onClick={() => setShowAll((v) => !v)} className="btn-outline">
                {showAll ? 'Tunjuk kurang' : `Lihat semua (${rows.length})`}
              </button>
            )
          }
        />
        {loading ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-96 rounded-[20px] bg-mist animate-pulse lg:col-span-7" />
            <div className="grid gap-4 lg:col-span-5">
              {[0, 1, 2].map((i) => <div key={i} className="h-28 rounded-[20px] bg-mist animate-pulse" />)}
            </div>
          </div>
        ) : (
          <>
            <div className={`grid gap-6 ${side.length ? 'lg:grid-cols-12' : ''}`}>
              <div className={side.length ? 'lg:col-span-7' : ''} data-fx="fade">
                <Featured n={first} />
              </div>
              {side.length > 0 && (
                <div className="grid content-start gap-4 lg:col-span-5" data-fx="stagger">
                  {side.map((n) => <Compact key={n.id} n={n} />)}
                </div>
              )}
            </div>
            {rest.length > 0 && (
              <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-fx="stagger">
                {rest.map((n) => <Compact key={n.id} n={n} />)}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default News;
