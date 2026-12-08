import { useEffect, useState } from 'react';
import { Users, GraduationCap, School, Calendar } from 'lucide-react';
import { useSite } from '../lib/data';

const Counter = ({ value, run }) => {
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
    <section id="stats" className="bg-surface border-y border-line">
      <div className="container-x py-12">
        <div className="grid grid-cols-3 gap-4 md:gap-8" data-fx="stagger">
          {items.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex flex-col md:flex-row items-center md:items-start gap-3 text-center md:text-left">
              <div className="hidden md:flex w-12 h-12 rounded-xl bg-white border border-line items-center justify-center">
                <Icon size={22} className="text-primary" />
              </div>
              <div>
                <div className="font-display text-3xl md:text-4xl font-bold text-primary">
                  {loading ? '–' : <Counter value={value} run={!loading} />}
                </div>
                <p className="text-sm text-muted">{label}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 flex items-center justify-center md:justify-start gap-1.5 text-xs text-muted">
          <Calendar size={14} /> Data tahun {s.tahun}
        </p>
      </div>
    </section>
  );
};

export default Stats;
