import { usePublishedList } from '../lib/data';
import { dayMonth, formatDate, parseDate } from '../lib/format';
import SectionHeading from './SectionHeading';

const COLORS = {
  Akademik: 'bg-blue-50 text-blue-700',
  Cuti: 'bg-green-50 text-green-700',
  Kokurikulum: 'bg-accent-light text-warning',
  Peperiksaan: 'bg-red-50 text-red-700',
  Program: 'bg-primary-tint text-primary',
};

const SchoolCalendar = () => {
  const year = new Date().getFullYear();
  const { rows, loading } = usePublishedList('calendar_events', {
    order: 'start_date',
    ascending: true,
    limit: 200,
    extra: (q) => q.gte('start_date', `${year}-01-01`).lte('start_date', `${year + 1}-12-31`),
  });
  if (!loading && rows.length === 0) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isPast = (e) => (parseDate(e.end_date || e.start_date) || today) < today;
  const upcoming = rows.filter((e) => !isPast(e));
  const list = upcoming.length ? upcoming.slice(0, 8) : rows.slice(-8);

  return (
    <section id="calendar" className="section bg-white">
      <div className="container-x">
        <SectionHeading eyebrow="Takwim" title="Acara akan datang" sub={`Takwim persekolahan ${year}. Tarikh boleh berubah mengikut makluman rasmi.`} />
        <ul className="grid md:grid-cols-2 gap-4" data-fx="stagger">
          {list.map((e) => {
            const { day, month } = dayMonth(e.start_date);
            return (
              <li key={e.id} className={`flex gap-4 rounded-xl border border-line p-4 ${isPast(e) ? 'opacity-60' : ''}`}>
                <div className="w-16 shrink-0 rounded-lg bg-primary text-white text-center py-2">
                  <div className="font-display text-2xl font-bold leading-none">{day}</div>
                  <div className="text-xs mt-1 uppercase">{month}</div>
                </div>
                <div className="min-w-0">
                  <span className={`badge ${COLORS[e.category] || 'bg-surface text-muted'}`}>{e.category}</span>
                  <h3 className="mt-1.5 font-semibold text-ink">{e.title}</h3>
                  <p className="text-xs text-muted mt-0.5">
                    {formatDate(e.start_date)}
                    {e.end_date && e.end_date !== e.start_date ? ` – ${formatDate(e.end_date)}` : ''}
                  </p>
                  {e.description && <p className="text-sm text-muted mt-1">{e.description}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default SchoolCalendar;
