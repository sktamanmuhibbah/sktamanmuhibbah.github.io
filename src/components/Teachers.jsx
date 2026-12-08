import { useMemo, useState } from 'react';
import { usePublishedList } from '../lib/data';
import { safeHttpUrl } from '../lib/format';
import SectionHeading from './SectionHeading';

const GROUPS = ['Pentadbir', 'Guru', 'Staf Sokongan'];

const initials = (name = '') =>
  name
    .replace(/\b(bin|binti|bt|b|a\/l|a\/p)\b\.?/gi, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

function Photo({ person, className = '' }) {
  const img = safeHttpUrl(person.image_url);
  return img ? (
    <img
      src={img}
      alt={person.name}
      loading="lazy"
      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${className}`}
    />
  ) : (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-tint to-white font-display text-4xl font-bold text-primary/40">
      {initials(person.name)}
    </div>
  );
}

// Kad besar untuk pentadbir
function LeaderCard({ person, featured }) {
  return (
    <article className={`group relative overflow-hidden rounded-2xl bg-primary shadow-sm ${featured ? 'sm:col-span-2 lg:col-span-1' : ''}`}>
      <div className="aspect-[4/5]">
        <Photo person={person} />
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1F1A2E]/95 via-[#1F1A2E]/60 to-transparent p-5 pt-16 text-white">
        <p className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide">
          {person.position}
        </p>
        <h3 className="mt-2 font-display text-lg font-bold leading-snug">{person.name}</h3>
      </div>
    </article>
  );
}

// Kad guru: foto, nama dan jawatan
function TeacherCard({ person }) {
  return (
    <article className="group text-center">
      <div className="relative mx-auto aspect-square overflow-hidden rounded-2xl ring-1 ring-line bg-white shadow-sm transition-shadow duration-300 group-hover:shadow-lg group-hover:ring-primary/30">
        <Photo person={person} />
        <div className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" />
      </div>
      <h3 className="mt-3 text-[15px] font-semibold leading-snug text-ink">{person.name}</h3>
      <p className="text-sm text-muted">{person.position}</p>
    </article>
  );
}

const Teachers = () => {
  const { rows } = usePublishedList('staff', {
    order: 'sort_order',
    ascending: true,
    statusField: 'published',
    limit: 200,
  });
  const [tab, setTab] = useState('Semua');

  const leaders = useMemo(() => rows.filter((r) => (r.category || 'Guru') === 'Pentadbir'), [rows]);
  const others = useMemo(() => rows.filter((r) => (r.category || 'Guru') !== 'Pentadbir'), [rows]);
  const tabs = useMemo(
    () => ['Semua', ...GROUPS.filter((g) => g !== 'Pentadbir' && others.some((r) => (r.category || 'Guru') === g))],
    [others],
  );
  const shown = tab === 'Semua' ? others : others.filter((r) => (r.category || 'Guru') === tab);

  if (!rows.length) return null;

  return (
    <section id="teachers" className="section bg-surface">
      <div className="container-x">
        <SectionHeading eyebrow="Warga Sekolah" title="Barisan guru dan staf" />

        {leaders.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {leaders.map((p, i) => (
              <LeaderCard key={p.id} person={p} featured={i === 0 && leaders.length % 2 === 1} />
            ))}
          </div>
        )}

        {others.length > 0 && (
          <div className={leaders.length ? 'mt-14' : ''}>
            {tabs.length > 2 && (
              <div className="mb-8 flex flex-wrap justify-center gap-2" role="tablist">
                {tabs.map((t) => (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={tab === t}
                    onClick={() => setTab(t)}
                    className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                      tab === t ? 'bg-primary text-white' : 'bg-white text-ink ring-1 ring-line hover:ring-primary/40'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-6 lg:grid-cols-5">
              {shown.map((p) => (
                <TeacherCard key={p.id} person={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Teachers;
