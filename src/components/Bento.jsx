import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Clock, Phone } from 'lucide-react';
import { useSite, usePublishedList } from '../lib/data';
import { formatDateLong, parseDate, scrollToId } from '../lib/format';
import { Counter } from './Stats';

// "Sepintas lalu": acara seterusnya, statistik, minggu ini dan model 3D dalam satu grid
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
const HARI_MS = 86400000;
const TILE = 'relative overflow-hidden rounded-[24px] p-5 md:p-6';

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// Corak tenun ringkas berilhamkan songket
const Songket = () => (
  <svg aria-hidden="true" className="absolute inset-0 h-full w-full text-gold opacity-[0.16]">
    <defs>
      <pattern id="songket" width="56" height="56" patternUnits="userSpaceOnUse">
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M28 4 52 28 28 52 4 28Z" />
          <path d="M28 15 41 28 28 41 15 28Z" />
          <path d="M0 8 8 0M48 0l8 8M56 48l-8 8M8 56l-8-8" />
        </g>
        <path d="M28 23 33 28 28 33 23 28Z" fill="currentColor" />
      </pattern>
      <linearGradient id="songket-pudar" x1="0" y1="1" x2="1" y2="0">
        <stop offset=".35" stopColor="#000" />
        <stop offset="1" stopColor="#fff" />
      </linearGradient>
      <mask id="songket-topeng"><rect width="100%" height="100%" fill="url(#songket-pudar)" /></mask>
    </defs>
    <rect width="100%" height="100%" fill="url(#songket)" mask="url(#songket-topeng)" />
  </svg>
);

const NextEvent = ({ event, today, loading }) => {
  const start = parseDate(event?.start_date);
  const days = start ? Math.round((start - today) / HARI_MS) : 0;
  return (
    <div className={`${TILE} col-span-2 flex min-h-[270px] flex-col bg-royal-deep text-white lg:row-span-2 lg:p-8`}>
      <Songket />
      <h2 className="relative !font-sans text-[15px] font-semibold text-gold-light">Acara seterusnya</h2>
      {event ? (
        <>
          <p className="relative mt-auto pt-8 font-serif font-semibold leading-none">
            {days > 0 ? (
              <>
                <span className="text-[84px] tracking-[-0.03em] md:text-[128px]">{days}</span>
                <span className="ml-3 text-2xl md:text-3xl">hari lagi</span>
              </>
            ) : (
              <span className="text-[44px] md:text-[64px]">{days === 0 ? 'Hari ini' : 'Sedang berlangsung'}</span>
            )}
          </p>
          <p className="relative mt-4 text-lg font-semibold leading-snug md:text-xl">{event.title}</p>
          <div className="relative mt-1 flex flex-wrap items-center justify-between gap-x-6">
            <p className="text-white/80">{HARI[start.getDay()]}, {formatDateLong(event.start_date)}</p>
            <button type="button" onClick={() => scrollToId('calendar')} className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-gold-light hover:text-white">
              Lihat takwim <ArrowRight size={18} />
            </button>
          </div>
        </>
      ) : (
        <p className="relative mt-auto pt-8 font-serif text-3xl font-semibold leading-tight">
          {loading ? 'Memuatkan takwim' : 'Tiada acara baharu dalam takwim'}
        </p>
      )}
    </div>
  );
};

const Angka = ({ label, value, loading, className }) => (
  <div className={`${TILE} flex min-h-[140px] flex-col justify-between ${className}`}>
    <p className="text-[15px] font-semibold">{label}</p>
    <p className="font-serif text-[48px] font-semibold leading-none tracking-[-0.02em] md:text-[60px]">
      {loading ? '–' : <Counter value={value} run />}
    </p>
  </div>
);

const Minggu = ({ events, today }) => {
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = iso(d);
    return { d, key, busy: events.some((e) => e.start_date <= key && (e.end_date || e.start_date) >= key) };
  });
  const count = week.filter((w) => w.busy).length;
  return (
    <div className={`${TILE} col-span-2 border border-line bg-white`}>
      <div className="flex items-center justify-between gap-4">
        <h2 className="!font-sans text-[15px] font-semibold text-ink">Minggu ini</h2>
        <p className="inline-flex items-center gap-1.5 text-sm text-muted">
          <CalendarDays size={16} /> {count ? `${count} hari ada acara` : 'Tiada acara'}
        </p>
      </div>
      <ol className="mt-5 grid grid-cols-7 gap-1.5 text-center">
        {week.map(({ d, key, busy }) => {
          const now = key === iso(today);
          return (
            <li key={key} aria-current={now ? 'date' : undefined} className={`relative rounded-2xl pb-4 pt-2.5 ${now ? 'bg-royal text-white' : 'bg-mist text-ink'}`}>
              <span className={`block text-xs ${now ? 'text-white/80' : 'text-muted'}`}>{HARI[d.getDay()].slice(0, 3)}</span>
              <span className="mt-0.5 block font-serif text-xl font-semibold md:text-2xl">{d.getDate()}</span>
              {busy && <span className="absolute bottom-2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-gold"><span className="sr-only">Ada acara</span></span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
};

const Bento = () => {
  const { statistik: s, profil, loading } = useSite();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const { rows, loading: loadingEvents } = usePublishedList('calendar_events', {
    order: 'start_date',
    ascending: true,
    limit: 40,
    extra: (q) => q.or(`start_date.gte.${iso(monday)},end_date.gte.${iso(monday)}`),
  });
  const next = rows.find((e) => parseDate(e.end_date || e.start_date) >= today);
  const n = (v) => Number(v) || 0;

  return (
    <section id="sepintas" className="bg-white">
      <div className="container-x pt-10 md:pt-16">
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:auto-rows-fr lg:grid-cols-4" data-fx="stagger">
          <NextEvent event={next} today={today} loading={loadingEvents} />
          <Angka label="Murid" value={n(s.murid)} loading={loading} className="bg-gold text-royal-deep" />
          <Angka label="Guru" value={n(s.guru)} loading={loading} className="bg-lavender text-royal" />
          <Angka label="Kelas" value={n(s.kelas)} loading={loading} className="bg-lavender text-royal" />
          <div className={`${TILE} flex min-h-[140px] flex-col justify-between border border-line bg-white`}>
            <div>
              <h2 className="flex items-center gap-1.5 !font-sans text-[15px] font-semibold text-ink"><Clock size={16} /> Waktu sekolah</h2>
              <p className="mt-2 text-sm leading-snug text-muted">{profil.operatingHours}</p>
            </div>
            <a href={`tel:${String(profil.phone).replace(/[^\d+]/g, '')}`} className="mt-2 inline-flex min-h-[44px] items-center gap-2 font-semibold text-royal hover:underline">
              <Phone size={16} /> {profil.phone}
            </a>
          </div>
          <Minggu events={rows} today={today} />
          <Link to="/kenali-sktm" className={`${TILE} group col-span-2 min-h-[180px] bg-[linear-gradient(120deg,#F3EEFB,#DCCFF2)]`}>
            <img
              src={`${import.meta.env.BASE_URL}3d/bangunan.webp`}
              alt=""
              loading="lazy"
              className="img-zoom absolute -right-6 bottom-0 h-full w-[62%] object-contain md:w-[70%] object-right-bottom"
            />
            <span className="relative flex h-full max-w-[46%] flex-col justify-between">
              <span className="font-serif text-xl font-semibold leading-tight text-royal-deep md:text-2xl">Kenali SKTM dalam 3D</span>
              <span className="mt-6 inline-flex items-center gap-1.5 font-semibold text-royal">
                Buka <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </span>
            </span>
          </Link>
        </div>
        {n(s.murid) > 0 && <p className="mt-4 text-[13px] text-muted">Statistik murid, guru dan kelas bagi tahun {s.tahun}.</p>}
      </div>
    </section>
  );
};

export default Bento;
