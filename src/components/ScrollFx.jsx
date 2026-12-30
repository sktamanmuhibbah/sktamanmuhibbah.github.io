import { useEffect } from 'react';
import { gsap, ScrollTrigger, startSmoothScroll, prefersReducedMotion } from '../lib/smooth';

/*
  Satu tempat untuk semua animasi scroll laman awam.
  Tanda pada elemen (data-fx):
    hero-words  tajuk banner: perkataan naik satu demi satu bila laman dibuka
    hero-fade   teks/butang banner: muncul selepas tajuk
    parallax    video/gambar banner bergerak perlahan semasa scroll
    words       tajuk seksyen: perkataan muncul satu demi satu ikut scroll
    eyebrow     label kecil atas tajuk
    fade        perenggan/blok biasa
    stagger     grid kad: setiap kad muncul bergilir
  Kandungan dari Supabase dimuat lewat, jadi MutationObserver memproses elemen baharu.
*/

const sel = (root, s) => {
  const out = [];
  if (root.matches?.(s)) out.push(root);
  root.querySelectorAll?.(s).forEach((el) => out.push(el));
  return out;
};

export default function ScrollFx() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const stopSmooth = startSmoothScroll();
    const done = new WeakSet();
    const tweens = [];
    const once = (el) => (done.has(el) ? false : (done.add(el), true));
    const track = (t) => tweens.push(t);

    const process = (root) => {
      if (!root || root.nodeType !== 1) return;

      sel(root, '[data-fx="hero-words"]').forEach((el) => {
        if (!once(el)) return;
        track(
          gsap.fromTo(
            el.querySelectorAll('.w-i'),
            { yPercent: 110, opacity: 0 },
            { yPercent: 0, opacity: 1, duration: 0.9, ease: 'power4.out', stagger: 0.08, delay: 0.15 },
          ),
        );
      });

      sel(root, '[data-fx="hero-fade"]').forEach((el, i) => {
        if (!once(el)) return;
        track(gsap.fromTo(el, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.55 + i * 0.12 }));
      });

      sel(root, '[data-fx="parallax"]').forEach((el) => {
        if (!once(el)) return;
        const section = el.closest('section') || el.parentElement;
        track(
          gsap.to(el, {
            yPercent: 18,
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true },
          }),
        );
      });

      // Tajuk seksyen: setiap perkataan naik mengikut kedudukan scroll
      sel(root, '[data-fx="words"]').forEach((el) => {
        if (!once(el)) return;
        track(
          gsap.fromTo(
            el.querySelectorAll('.w-i'),
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              ease: 'power2.out',
              stagger: 0.12,
              scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 62%', scrub: 0.6 },
            },
          ),
        );
      });

      sel(root, '[data-fx="eyebrow"]').forEach((el) => {
        if (!once(el)) return;
        track(
          gsap.fromTo(
            el,
            { opacity: 0, x: -16, letterSpacing: '0.3em' },
            {
              opacity: 1,
              x: 0,
              letterSpacing: '0.08em',
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: 'play none none none' },
            },
          ),
        );
      });

      sel(root, '[data-fx="fade"]').forEach((el) => {
        if (!once(el)) return;
        track(
          gsap.fromTo(
            el,
            { opacity: 0, y: 28 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' },
            },
          ),
        );
      });

      // Grid kad: kad yang masuk serentak dalam satu baris muncul bergilir
      sel(root, '[data-fx="stagger"]').forEach((grid) => {
        const kids = [...grid.children].filter((c) => !done.has(c));
        if (!kids.length) return;
        kids.forEach((c) => done.add(c));
        gsap.set(kids, { opacity: 0, y: 40 });
        ScrollTrigger.batch(kids, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, overwrite: true }),
        });
      });
    };

    process(document.body);
    ScrollTrigger.refresh();

    // Proses kandungan yang dimuat kemudian (berita, galeri, guru dari Supabase)
    let raf = 0;
    const mo = new MutationObserver((muts) => {
      let changed = false;
      muts.forEach((m) =>
        m.addedNodes.forEach((n) => {
          if (n.nodeType === 1) {
            process(n.closest?.('[data-fx="stagger"]') || n);
            changed = true;
          }
        }),
      );
      if (changed) {
        cancelAnimationFrame(raf);
        // true = tunggu scroll berhenti dahulu, supaya laman tidak tersentak semasa jari menatal
        raf = requestAnimationFrame(() => ScrollTrigger.refresh(true));
      }
    });
    // Perhati #root sahaja, JANGAN document.body: refresh() menambah dan membuang satu <div>
    // ukuran pada body, jadi memerhati body mencetuskan refresh tanpa henti (laman bergetar di iPhone).
    mo.observe(document.getElementById('root'), { childList: true, subtree: true });

    // Gambar yang siap dimuat mengubah tinggi laman
    const onLoad = () => ScrollTrigger.refresh(true);
    window.addEventListener('load', onLoad);

    return () => {
      mo.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('load', onLoad);
      tweens.forEach((t) => t.kill());
      ScrollTrigger.getAll().forEach((t) => t.kill());
      stopSmooth();
    };
  }, []);

  return null;
}
