import { useEffect, useState } from 'react';
import { Users, GraduationCap, School, Calendar } from 'lucide-react';
import { useSite } from '../lib/data';

export const Counter = ({ value, run }) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || value === 0) {
      setN(value);
      return;
    }
    const start = performance.now();
    let raf;
    const tick = (t) => {
      const p = Math.min((t - start) / 1200, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, run]);
  return <>{n.toLocaleString('ms-MY')}</>;
};

const Stats = () => {
  const { statistik: s, loading } = useSite();
  const items = [
    { label: 'Murid', value: Number(s.murid) || 0, icon: Users },
    { label: 'Guru', value: Number(s.guru) || 0, icon: GraduationCap },
    { label: 'Kelas', value: Number(s.kelas) || 0, icon: School },
  ];
  const hasData = items.some((i) => i.value > 0);
  if (!loading && !hasData) return null;

  return (
    <section id="stats" className="bg-white">
      <div className="container-x pt-8 md:pt-10">
        <div className="grid grid-cols-3 gap-2.5 md:gap-5" data-fx="stagger">
          {items.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="flex flex-col md:flex-row items-center gap-2.5 md:gap-[18px] rounded-[20px] border border-line bg-gradient-to-b from-white to-lavender px-2 py-[18px] md:p-[26px] text-center md:text-left shadow-soft transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="w-11 h-11 md:w-14 md:h-14 shrink-0 rounded-xl md:rounded-2xl bg-royal text-gold flex items-center justify-center shadow-[0_10px_20px_-10px_rgba(59,15,122,.7)]">
                <Icon className="w-[22px] h-[22px] md:w-[26px] md:h-[26px]" />
              </div>
              <div>
                <div className="font-serif text-[32px] md:text-[44px] font-semibold leading-none text-royal-deep">
                  {loading ? '–' : <Counter value={value} run={!loading} />}
                </div>
                <p className="mt-1 text-[13px] md:text-sm text-muted">{label}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 flex items-center justify-center md:justify-start gap-1.5 text-[13px] text-muted">
          <Calendar size={14} /> Data tahun {s.tahun}
        </p>
      </div>
    </section>
  );
};

export default Stats;
