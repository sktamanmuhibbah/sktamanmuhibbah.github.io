import { useEffect, useRef } from 'react';
import { Eye, Target, Flag } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useSite } from '../lib/data';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/smooth';
import SectionHeading from './SectionHeading';

/*
  Visi, misi dan objektif.
  Idea dari Design Spells:
   - Kad visi "terapung" dan condong mengikut tetikus (Campsite floating cards)
   - Kad misi bertindan semasa scroll, kad lama mengecil ke belakang (Notion Calendar stacked trail)
*/

// Kad visi: condong 3D lembut ikut kedudukan tetikus, ada kilauan cahaya
function VisionCard({ text }) {
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 150, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-9, 9]), { stiffness: 150, damping: 18 });
  const glowX = useTransform(mx, (v) => `${v * 100}%`);
  const glowY = useTransform(my, (v) => `${v * 100}%`);
  const glow = useTransform(
    [glowX, glowY],
    ([x, y]) => `radial-gradient(420px circle at ${x} ${y}, rgba(255,255,255,0.18), transparent 60%)`,
  );

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const reset = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <div style={{ perspective: 1000 }}>
      <motion.div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={reset}
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        whileHover={{ y: -6 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-[#5B21B6] to-[#3B1574] p-8 text-white shadow-[0_30px_60px_-20px_rgba(76,29,149,0.55)] md:p-10"
      >
        {/* kilauan ikut tetikus */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{ background: glow }}
        />
        <span aria-hidden="true" className="absolute -right-4 -top-10 select-none font-display text-[180px] font-bold leading-none text-white/10">
          “
        </span>
        <div className="relative" style={{ transform: 'translateZ(40px)' }}>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
            <Eye size={14} className="text-amber-300" /> Visi
          </div>
          <p className="mt-6 font-display text-2xl font-bold leading-snug md:text-[28px]">{text}</p>
          <div className="mt-8 h-1 w-16 rounded-full bg-accent" />
        </div>
      </motion.div>
    </div>
  );
}

// Senarai misi sebagai kad bertindan (sticky) semasa scroll
function MissionStack({ items }) {
  const wrap = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !wrap.current) return undefined;
    const cards = [...wrap.current.querySelectorAll('[data-mission-card]')];
    const ctx = gsap.context(() => {
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        // Bila kad seterusnya naik menutup, kad ini mengecil dan malap sedikit
        gsap.fromTo(card.firstElementChild, { scale: 1, filter: 'brightness(1)' }, {
          scale: 0.93,
          filter: 'brightness(0.97)',
          ease: 'none',
          scrollTrigger: { trigger: next, start: 'top 85%', end: 'top 30%', scrub: true },
        });
      });
    }, wrap);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [items.length]);

  return (
    <div ref={wrap} className="relative">
      {items.map((m, i) => (
        <div
          key={i}
          data-mission-card
          className="sticky pb-4 md:pb-[9vh] last:pb-0"
          style={{ top: `calc(6rem + ${i * 16}px)`, zIndex: i + 1 }}
        >
          <div className="origin-top rounded-2xl border border-line bg-white p-6 shadow-[0_10px_30px_-12px_rgba(31,26,46,0.18)] will-change-transform md:p-7">
            <div className="flex items-start gap-5">
              <span className="font-display text-4xl font-bold leading-none text-primary/20 md:text-5xl">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="pt-1 text-[15px] leading-relaxed text-ink md:text-base">{m}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const About = () => {
  const { visi_misi: vm } = useSite();
  const missions = vm.mission || [];

  return (
    <section id="about" className="section bg-white">
      <div className="container-x">
        <SectionHeading eyebrow="Profil Sekolah" title="Visi, misi dan hala tuju" />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Kiri: visi kekal di skrin semasa misi di-scroll */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24" data-fx="fade">
              <VisionCard text={vm.vision} />
            </div>
          </div>

          {/* Kanan: misi bertindan */}
          <div className="lg:col-span-7">
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-accent">
              <Target size={16} /> Misi
            </div>
            <MissionStack items={missions} />
          </div>
        </div>

        {vm.objectives?.length > 0 && (
          <div className="mt-16">
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-accent">
              <Flag size={16} /> Objektif
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {vm.objectives.map((o, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
                  viewport={{ once: true, margin: '0px 0px -60px 0px' }}
                  whileHover={{ y: -6, rotate: i % 2 ? 0.6 : -0.6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                  className="group relative overflow-hidden rounded-2xl bg-surface p-6"
                >
                  <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-primary to-accent transition-transform duration-500 group-hover:scale-x-100" />
                  <span className="font-display text-3xl font-bold text-primary/25">0{i + 1}</span>
                  <p className="mt-3 text-sm leading-relaxed text-ink">{o}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default About;
