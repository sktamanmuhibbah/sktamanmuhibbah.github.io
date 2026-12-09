import { useState } from 'react';
import { usePublishedList } from '../lib/data';
import { formatDate } from '../lib/format';
import SectionHeading from './SectionHeading';
import ImageBox from './ImageBox';

const Activities = () => {
  const { rows, loading } = usePublishedList('activities', { order: 'date', limit: 30 });
  const [showAll, setShowAll] = useState(false);
  if (!loading && rows.length === 0) return null;
  const list = showAll ? rows : rows.slice(0, 6);

  return (
    <section id="activities" className="section bg-mist">
      <div className="container-x">
        <SectionHeading
          eyebrow="Aktiviti"
          title="Program dan aktiviti murid"
          action={
            rows.length > 6 && (
              <button onClick={() => setShowAll((v) => !v)} className="btn-outline">
                {showAll ? 'Tunjuk kurang' : 'Lihat semua aktiviti'}
              </button>
            )
          }
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" data-fx="stagger">
          {list.map((a) => (
            <article key={a.id} className="card group">
              <div className="relative">
                <ImageBox src={a.image_url} alt={a.image_alt || a.title} ratio="aspect-[4/3]" imgClassName="img-zoom" />
                {a.category && (
                  <span className="chip absolute left-3.5 top-3.5 bg-white/90 text-royal backdrop-blur-sm">{a.category}</span>
                )}
              </div>
              <div className="p-[22px]">
                <p className="text-[13px] text-muted">{formatDate(a.date)}</p>
                <h3 className="mt-1.5 text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-royal">{a.title}</h3>
                {a.description && <p className="mt-2 text-[15px] text-muted">{a.description}</p>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Activities;
