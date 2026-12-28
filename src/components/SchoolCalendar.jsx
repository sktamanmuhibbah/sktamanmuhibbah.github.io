import { usePublishedList } from '../lib/data';
import { BULAN_PENUH, dayMonth, formatDate, parseDate } from '../lib/format';
import SectionHeading from './SectionHeading';

const COLORS = {
  Akademik: 'bg-blue-50 text-blue-700',
  Cuti: 'bg-green-50 text-green-700',
  Kokurikulum: 'bg-gold-soft text-gold-text',
  Peperiksaan: 'bg-red-50 text-red-700',
  Program: 'bg-lavender text-royal',
};

const HARI = ['Is', 'Se', 'Ra', 'Kh', 'Ju', 'Sa', 'Ah'];

// Kalendar kecil bulan semasa: tanda hari ini dan hari yang ada acara
function MonthGrid({ events, today }) {
  const y = today.getFullYear();
  const m = today.getMonth();
  const days = new Date(y, m + 1, 0).getDate();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7; // Isnin hari pertama
  const marked = new Set();
  events.forEach((e) => {
    const s = parseDate(e.start_date);
    const end = parseDate(e.end_date) || s;
    if (!s) return;
    for (let d = new Date(s); d <= end; d.setDate(d.getDate() + 1)) {
      if (d.getFullYear() === y && d.getMonth() === m) marked.add(d.getDate());
    }
  });

  return (
    <div className="rounded-[20px] border border-line bg-white p-5 md:p-6 shadow-soft">
      <div className="flex items-baseline justify-between">
        <h3 className="text-xl font-semibold text-ink">{BULAN_PENUH[m]} {y}</h3>
        <span className="text-[13px] text-muted">Bulan ini</span>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[13px]">
        {HARI.map((h) => (
          <span key={h} className="py-1.5 text-xs font-semibold text-muted">{h}</span>
        ))}
        {Array.from({ length: lead }, (_, i) => <span key={`k${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const d = i + 1;
          const isToday = d === today.getDate();
          return (
            <span
              key={d}
              className={`relative flex aspect-square items-center justify-center rounded-[10px] ${
                isToday ? 'bg-royal font-semibold text-white' : 'text-ink'
              }`}
            >
              {d}
              {marked.has(d) && <span className="absolute bottom-1 h-[5px] w-[5px] rounded-full bg-gold" aria-hidden="true" />}
            </span>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-royal" />Hari ini</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-gold" />Ada acara</span>
      </div>
    </div>
  );
}

const SchoolCalendar = () => {
  const year = new Date().getFullYear();
  const { rows, loading } = usePublishedList('calendar_events', {
    order: 'start_date',
    ascending: true,
    limit: 200,
    // Termasuk acara yang bermula tahun lepas tetapi tamat tahun ini (contoh: cuti Disember-Januari)
    extra: (q) => q.or(`start_date.gte.${year}-01-01,end_date.gte.${year}-01-01`).lte('start_date', `${year + 1}-12-31`),
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isPast = (e) => (parseDate(e.end_date || e.start_date) || today) < today;
  const upcoming = rows.filter((e) => !isPast(e));
  const list = upcoming.length ? upcoming.slice(0, 8) : rows.slice(-8);

  return (
    <section id="calendar" className="section bg-mist">
      <div className="container-x">
        <SectionHeading eyebrow="Takwim" title="Acara akan datang" sub={`Takwim persekolahan ${year}. Tarikh boleh berubah mengikut makluman rasmi.`} />
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-7">
          <div className="lg:col-span-4" data-fx="fade">
            <MonthGrid events={rows} today={today} />
          </div>
          {!loading && rows.length === 0 && (
            <p className="rounded-[18px] border border-line bg-white p-6 text-muted lg:col-span-8">Takwim aktiviti sekolah akan dikemas kini tidak lama lagi.</p>
          )}
          <ul className="grid gap-3 lg:col-span-8" data-fx="stagger">
            {list.map((e) => {
              const { day, month } = dayMonth(e.start_date);
              return (
                <li
                  key={e.id}
                  className={`flex items-center gap-4 md:gap-[18px] rounded-[18px] border border-line bg-white px-4 py-4 md:px-[18px] transition-[box-shadow,border-color] duration-300 hover:border-royal/25 hover:shadow-soft ${isPast(e) ? 'opacity-60' : ''}`}
                >
                  <div className="w-16 shrink-0 rounded-[14px] bg-lavender py-2.5 text-center text-royal">
                    <div className="font-serif text-[26px] font-semibold leading-none">{day}</div>
                    <div className="mt-1 text-xs font-semibold uppercase">{month}</div>
                  </div>
                  <div className="min-w-0">
                    <span className={`chip ${COLORS[e.category] || 'bg-mist text-muted'}`}>{e.category}</span>
                    <h3 className="mt-1.5 font-sans text-base font-semibold leading-snug text-ink">{e.title}</h3>
                    <p className="mt-0.5 text-[13px] text-muted">
                      {formatDate(e.start_date)}
                      {e.end_date && e.end_date !== e.start_date ? ` – ${formatDate(e.end_date)}` : ''}
                    </p>
                    {e.description && <p className="mt-1 text-sm text-muted">{e.description}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default SchoolCalendar;
