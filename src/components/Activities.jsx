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
    <section id="activities" className="section bg-white">
      <div className="container-x">
        <SectionHeading
          eyebrow="Aktiviti"
          title="Program dan aktiviti murid"
          action={
            rows.length > 6 && (
              <button onClick={() => setShowAll((v) => !v)} className="btn-secondary">
                {showAll ? 'Tunjuk kurang' : 'Lihat semua aktiviti'}
              </button>
            )
          }
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" data-fx="stagger">
          {list.map((a) => (
            <article key={a.id} className="card">
              <ImageBox src={a.image_url} alt={a.image_alt || a.title} />
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="badge bg-accent-light text-warning">{a.category}</span>
                  <span className="text-muted">{formatDate(a.date)}</span>
                </div>
                <h3 className="mt-3 font-semibold text-ink leading-snug">{a.title}</h3>
                {a.description && <p className="mt-2 text-sm text-muted">{a.description}</p>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Activities;
