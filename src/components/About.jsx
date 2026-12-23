import { useEffect, useRef } from 'react';
import { Eye, Target, Flag, Users } from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useSite } from '../lib/data';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/smooth';
import SectionHeading from './SectionHeading';

/*
  Visi, misi, budaya dan objektif.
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
        className="relative overflow-hidden rounded-[28px] bg-[radial-gradient(120%_90%_at_100%_0%,rgba(201,162,39,.28),transparent_55%),linear-gradient(150deg,#4C1D95,#3B0F7A_55%,#1C0A3A)] p-8 text-white shadow-[0_30px_60px_-24px_rgba(59,15,122,0.6)] md:p-11"
      >
        {/* kilauan ikut tetikus */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{ background: glow }}
        />
        <span aria-hidden="true" className="absolute -right-2 -top-10 select-none font-serif text-[190px] font-semibold leading-none text-white/[.08]">
          “
        </span>
        <div className="relative" style={{ transform: 'translateZ(40px)' }}>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/[.12] px-3 py-1.5 text-[13px] font-semibold text-[#F2E3A9]">
            <Eye size={14} /> Visi
          </div>
          <p className="mt-6 font-serif text-[23px] font-semibold leading-[1.32] md:text-[29px]">{text}</p>
          <div className="mt-8 h-0.5 w-16 bg-gold" />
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
          <div className="origin-top rounded-[18px] border border-line bg-white p-6 shadow-soft will-change-transform transition-colors duration-300 hover:border-gold/60 md:p-7">
            <div className="flex items-start gap-5">
              <span className="font-serif text-[32px] font-semibold leading-none text-gold md:text-4xl">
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
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-gold-text">
              <Target size={16} /> Misi
            </div>
            {missions.length === 1 ? (
              <p className="font-serif text-[23px] font-semibold leading-[1.35] text-ink md:text-[29px]" data-fx="fade">{missions[0]}</p>
            ) : (
              <MissionStack items={missions} />
            )}

            {vm.culture?.length > 0 && (
              <div className="mt-10 md:mt-12">
                <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-gold-text">
                  <Users size={16} /> Budaya
                </div>
                <ul className="grid grid-cols-2 gap-x-6">
                  {vm.culture.map((c) => (
                    <li key={c} className="border-t border-line py-4 font-serif text-lg font-semibold text-royal md:text-xl">{c}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {vm.objectives?.length > 0 && (
          <div className="mt-16">
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-gold-text">
              <Flag size={16} /> Objektif
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {vm.objectives.map((o, i) => {
                const [head, ...rest] = o.split(': ');
                return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
                  viewport={{ once: true, margin: '0px 0px -60px 0px' }}
                  whileHover={{ y: -6, rotate: i % 2 ? 0.6 : -0.6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                  className="group relative overflow-hidden rounded-[18px] border border-transparent bg-mist p-6 transition-colors duration-300 hover:border-line hover:bg-white hover:shadow-soft"
                >
                  <span className="font-serif text-3xl font-semibold text-royal/30">0{i + 1}</span>
                  <p className={`mt-3 leading-relaxed text-ink ${rest.length ? 'font-semibold' : 'text-sm'}`}>{head}</p>
                  {rest.length > 0 && <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{rest.join(': ')}</p>}
                </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default About;
