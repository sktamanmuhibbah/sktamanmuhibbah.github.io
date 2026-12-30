import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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

// Bulan sebagai satu nombor (tahun x 12 + bulan) supaya mudah dibanding dan digerakkan
const ymOf = (d) => d.getFullYear() * 12 + d.getMonth();
const namaBulan = (ym) => `${BULAN_PENUH[ym % 12]} ${Math.floor(ym / 12)}`;

const NAV_BTN =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-line text-royal transition-colors hover:bg-lavender disabled:opacity-35 disabled:hover:bg-transparent';

// Kalendar satu bulan: pilihan bulan, tanda hari ini dan hari yang ada acara
function MonthGrid({ events, today, ym, min, max, onChange }) {
  const y = Math.floor(ym / 12);
  const m = ym % 12;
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
      <div className="flex items-center gap-1.5">
        <button type="button" className={NAV_BTN} onClick={() => onChange(ym - 1)} disabled={ym <= min} aria-label="Bulan sebelumnya">
          <ChevronLeft size={20} />
        </button>
        <select
          value={ym}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Pilih bulan"
          className="h-11 min-w-0 flex-1 cursor-pointer rounded-[12px] border border-line bg-white px-2 text-base font-semibold text-ink lg:text-sm xl:px-3 xl:text-base"
        >
          {Array.from({ length: max - min + 1 }, (_, i) => (
            <option key={min + i} value={min + i}>{namaBulan(min + i)}</option>
          ))}
        </select>
        <button type="button" className={NAV_BTN} onClick={() => onChange(ym + 1)} disabled={ym >= max} aria-label="Bulan seterusnya">
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[13px]">
        {HARI.map((h) => (
          <span key={h} className="py-1.5 text-xs font-semibold text-muted">{h}</span>
        ))}
        {Array.from({ length: lead }, (_, i) => <span key={`k${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const d = i + 1;
          const isToday = ym === ymOf(today) && d === today.getDate();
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

function EventItem({ event: e, past }) {
  const { day, month } = dayMonth(e.start_date);
  return (
    <li
      className={`flex items-center gap-4 md:gap-[18px] rounded-[18px] border border-line bg-white px-4 py-4 md:px-[18px] transition-[box-shadow,border-color] duration-300 hover:border-royal/25 hover:shadow-soft ${past ? 'opacity-60' : ''}`}
    >
      <div className="w-16 shrink-0 rounded-[14px] bg-lavender py-2.5 text-center text-royal">
        <div className="font-serif text-[26px] font-semibold leading-none">{day}</div>
        <div className="mt-1 text-xs font-semibold uppercase">{month}</div>
      </div>
      <div className="min-w-0">
        <span className={`chip ${COLORS[e.category] || 'bg-mist text-muted'}`}>{e.category}</span>
        <h4 className="mt-1.5 font-sans text-base font-semibold leading-snug text-ink">{e.title}</h4>
        <p className="mt-0.5 text-[13px] text-muted">
          {formatDate(e.start_date)}
          {e.end_date && e.end_date !== e.start_date ? ` – ${formatDate(e.end_date)}` : ''}
        </p>
        {e.description && <p className="mt-1 text-sm text-muted">{e.description}</p>}
      </div>
    </li>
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

  // null = paparan asal (acara akan datang); nombor = bulan yang dipilih pengunjung
  const [picked, setPicked] = useState(null);
  // Animasi masuk hanya untuk paparan pertama; selepas bulan ditukar, senarai mesti terus kelihatan
  const [touched, setTouched] = useState(false);
  const pick = (ym) => {
    setTouched(true);
    setPicked(ym);
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isPast = (e) => (parseDate(e.end_date || e.start_date) || today) < today;
  const upcoming = rows.filter((e) => !isPast(e));
  const list = upcoming.length ? upcoming.slice(0, 8) : rows.slice(-8);

  const nowYm = ymOf(today);
  const startYm = (e) => ymOf(parseDate(e.start_date));
  const endYm = (e) => ymOf(parseDate(e.end_date || e.start_date));
  const min = rows.reduce((a, e) => Math.min(a, Math.max(startYm(e), year * 12)), nowYm);
  const max = rows.reduce((a, e) => Math.max(a, endYm(e)), nowYm);
  const inMonth = picked === null ? [] : rows.filter((e) => startYm(e) <= picked && endYm(e) >= picked);

  return (
    <section id="calendar" className="section bg-mist">
      <div className="container-x">
        <SectionHeading eyebrow="Takwim" title="Takwim persekolahan" sub="Pilih bulan untuk melihat acara sepanjang tahun. Tarikh boleh berubah mengikut makluman rasmi." />
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-7">
          <div className="lg:col-span-4" data-fx="fade">
            <MonthGrid events={rows} today={today} ym={picked ?? nowYm} min={min} max={max} onChange={pick} />
          </div>
          {!loading && rows.length === 0 && (
            <p className="rounded-[18px] border border-line bg-white p-6 text-muted lg:col-span-8">Takwim aktiviti sekolah akan dikemas kini tidak lama lagi.</p>
          )}
          {rows.length > 0 && (
            <div className="lg:col-span-8">
              <div className="mb-3 flex min-h-[44px] flex-wrap items-center justify-between gap-x-4">
                <h3 className="text-xl font-semibold text-ink" aria-live="polite">
                  {picked === null ? (upcoming.length ? 'Acara akan datang' : 'Acara lepas') : namaBulan(picked)}
                </h3>
                {picked !== null && (
                  <button type="button" onClick={() => pick(null)} className="inline-flex min-h-[44px] items-center font-semibold text-royal hover:underline">
                    Lihat acara akan datang
                  </button>
                )}
              </div>
              {picked === null ? (
                <ul key="akan-datang" className="grid gap-3" data-fx={touched ? undefined : 'stagger'}>
                  {list.map((e) => <EventItem key={e.id} event={e} past={isPast(e)} />)}
                </ul>
              ) : (
                <ul key="bulan" className="grid gap-3">
                  {inMonth.map((e) => <EventItem key={e.id} event={e} past={isPast(e)} />)}
                  {inMonth.length === 0 && (
                    <li className="rounded-[18px] border border-line bg-white p-6 text-muted">Tiada acara pada bulan ini.</li>
                  )}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default SchoolCalendar;
