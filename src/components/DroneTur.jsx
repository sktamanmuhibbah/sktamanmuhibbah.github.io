import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { gsap } from '../lib/smooth';
import { laluanDrone, tur } from '../data/tur';

/*
  Lawatan 3D, dibuka dengan butang di banner (Hero). Video drone zum ke sekolah,
  bertukar kepada model 3D pada sudut yang sama, kemudian pelawat bergerak dari
  satu hentian ke hentian lain. Model dan Three.js dimuat hanya selepas butang ditekan.
*/
const base = import.meta.env.BASE_URL;
const ZUM = 0.6; // 0 hingga ZUM: video zum; ZUM hingga 1: bertukar kepada 3D
// Dalam setiap langkah, kamera bergerak dari 0 hingga TIBA dan diam selepasnya (lihat camAt dalam turScene)
const TIBA = 0.55;

const clamp = (v) => Math.min(1, Math.max(0, v));

// Pelayar tanpa WebGL, mod jimat data atau kurang gerakan: butang membuka page Kenali SKTM
export function bolehTur() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (navigator.connection?.saveData) return false;
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

export default function DroneTur({ media, intro, onClose }) {
  const holder = useRef(null);
  const layer = useRef(null);
  const pins = useRef([]);
  const scene = useRef(null);
  const now = useRef({ v: 0, pos: 0 });
  const touch = useRef(null);
  const closing = useRef(false);
  const [zoomed, setZoomed] = useState(false);
  const [stop, setStop] = useState(-1);
  const [state, setState] = useState('loading'); // loading | ready | error

  const apply = useCallback(() => {
    if (!media.current || !layer.current) return;
    const { v, pos } = now.current;
    const { clientWidth: W, clientHeight: H } = media.current;
    const d = laluanDrone(media.current.querySelector('video')?.currentTime || 0);
    const frame = Math.max(W, (H * 16) / 9); // object-cover, video 16:9
    const x = 0.5 + ((d.x - 0.5) * frame) / W;
    const y = 0.5 + ((d.y - 0.5) * frame * 9) / 16 / H;
    const zoom = Math.max(1, (0.8 * W) / (d.w * frame));
    const fade = clamp((v - ZUM) / (1 - ZUM));
    media.current.style.transformOrigin = `${x * 100}% ${y * 100}%`;
    media.current.style.transform = `scale(${1 + (zoom - 1) * clamp(v / ZUM)})`;
    media.current.style.opacity = 1 - fade;
    intro.current.style.opacity = 1 - clamp(v / 0.25);
    layer.current.style.opacity = fade;
    scene.current?.start({ x, y, el: d.el, f: (d.w * frame * zoom) / W });
    scene.current?.set(pos, fade > 0);
  }, [media, intro]);

  // Buka: hentikan video dan scroll, zum, dan muat model serentak
  useEffect(() => {
    let live = true;
    const s = now.current;
    const video = media.current.querySelector('video');
    const picture = media.current;
    const text = intro.current;
    const before = document.activeElement;
    video?.pause();
    window.__lenis?.scrollTo(0, { immediate: true, force: true });
    window.__lenis?.stop();
    text.inert = true;
    layer.current.focus({ preventScroll: true });
    gsap.to(s, { v: ZUM, duration: 1.3, ease: 'power2.inOut', onUpdate: apply, onComplete: () => live && setZoomed(true) });

    import('../lib/turScene')
      .then(({ createTurScene }) => {
        if (!live) return;
        scene.current = createTurScene(holder.current, {
          src: `${base}3d/bangunan-web.glb`,
          labels: () => pins.current,
          onReady: () => live && setState('ready'),
          onError: () => live && setState('error'),
        });
        apply();
      })
      .catch(() => live && setState('error'));
    window.addEventListener('resize', apply);

    return () => {
      live = false;
      gsap.killTweensOf(s);
      window.removeEventListener('resize', apply);
      scene.current?.dispose();
      scene.current = null;
      s.v = 0;
      s.pos = 0;
      closing.current = false;
      picture.style.transform = '';
      picture.style.opacity = '';
      text.style.opacity = '';
      text.inert = false;
      window.__lenis?.start();
      video?.play().catch(() => {});
      before?.focus?.({ preventScroll: true });
    };
  }, [media, intro, apply]);

  const go = useCallback((i) => {
    if (closing.current || i < 0 || i >= tur.length) return;
    const s = now.current;
    // Langkau bahagian diam supaya kamera terus bergerak sebaik sahaja butang ditekan
    const step = Math.floor(s.pos);
    const maju = i >= step;
    if (s.pos - step >= TIBA) s.pos = maju ? step + 1 : step + TIBA;
    const to = maju ? i + TIBA : i + 0.999;
    setStop(i);
    gsap.killTweensOf(s, 'pos');
    gsap.to(s, { pos: to, duration: Math.min(3.2, Math.max(0.6, Math.abs(to - s.pos) * 2.4)), ease: 'none', onUpdate: apply });
  }, [apply]);

  // Video sudah zum dan model sudah sedia: tukar kepada 3D dan pergi ke hentian pertama
  useEffect(() => {
    if (!zoomed || state === 'loading' || closing.current) return;
    gsap.to(now.current, { v: 1, duration: 0.8, ease: 'none', onUpdate: apply, onComplete: () => go(0) });
  }, [zoomed, state, apply, go]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    gsap.killTweensOf(now.current);
    setStop(-1);
    gsap.to(now.current, { v: 0, duration: 0.9, ease: 'power2.inOut', onUpdate: apply, onComplete: onClose });
  }, [apply, onClose]);

  const onKeyDown = (e) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight' && stop >= 0) go(stop + 1);
    else if (e.key === 'ArrowLeft' && stop >= 0) go(stop - 1);
    else if (e.key === 'Tab') {
      // Kekalkan fokus papan kekunci dalam lawatan
      const all = [...layer.current.parentElement.querySelectorAll('[data-tur] button:not(:disabled), [data-tur] a[href]')].filter((n) => n.tabIndex >= 0);
      const at = all.indexOf(document.activeElement);
      const next = e.shiftKey ? (at <= 0 ? all.length - 1 : at - 1) : (at + 1) % all.length;
      e.preventDefault();
      all[next]?.focus();
    }
  };

  // Telefon: leret kiri atau kanan untuk bertukar hentian
  const onTouchEnd = (e) => {
    const a = touch.current;
    const b = e.changedTouches[0];
    touch.current = null;
    if (!a || stop < 0) return;
    const dx = b.clientX - a.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(b.clientY - a.y)) go(stop + (dx < 0 ? 1 : -1));
  };

  const round = 'inline-flex h-12 w-12 items-center justify-center rounded-full transition-colors disabled:opacity-35';

  return (
    <div
      data-tur
      role="dialog"
      aria-modal="true"
      aria-label="Lawatan 3D sekolah"
      onKeyDown={onKeyDown}
      onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={onTouchEnd}
      className="absolute inset-0 touch-none text-white"
    >
      <div ref={layer} tabIndex={-1} className="absolute inset-0 !outline-none !ring-0 !ring-offset-0" style={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_58%_45%,#4C1D95,#2A0B58_55%,#1C0A3A)]" aria-hidden="true" />
      {state === 'error' && (
        <img
          src={`${base}3d/bangunan.webp`}
          alt="Model 3D bangunan SK Taman Muhibbah"
          className="absolute inset-x-0 top-[16%] mx-auto h-[52%] w-full object-contain md:left-[24%] md:top-[14%] md:h-[72%] md:w-[74%]"
        />
      )}
      <div ref={holder} aria-hidden="true" className="absolute inset-0" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-royal-deep via-royal-deep/80 to-transparent md:inset-y-0 md:right-auto md:h-full md:w-[50%] md:bg-gradient-to-r" aria-hidden="true" />

      {/* Label pada bangunan: kedudukan dikira oleh turScene */}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${state === 'ready' ? '' : 'hidden'}`}>
        {tur.flatMap((s, i) =>
          s.labels.map(([name, x, y, z], j) => (
            <div
              key={`${i}-${name}`}
              ref={(n) => { pins.current[i * 10 + j] = n; }}
              data-x={x}
              data-y={y}
              data-z={z}
              className="absolute left-0 top-0"
            >
              <div
                className={`absolute bottom-0 left-0 flex -translate-x-1/2 flex-col items-center transition-[opacity,transform] duration-500 ${stop === i ? 'opacity-100' : 'translate-y-3 opacity-0'}`}
                style={{ transitionDelay: stop === i ? `${350 + j * 130}ms` : '0ms' }}
              >
                <span className="whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-royal-deep shadow-lift md:text-sm">{name}</span>
                <span className={`w-px bg-gold md:h-10 ${j === 1 ? 'h-16' : 'h-6'}`} />
                <span className="-mt-1 h-2 w-2 rounded-full bg-gold ring-4 ring-gold/30" />
              </div>
            </div>
          )),
        )}
      </div>

      <div className="container-x absolute inset-0 flex items-end pb-28 md:items-center md:pb-0 md:pt-0">
        <ol className="grid w-full max-w-[330px] md:max-w-[300px] lg:max-w-[340px]">
          {tur.map((s, i) => (
            <li
              key={s.title}
              className={`col-start-1 row-start-1 self-end transition-[opacity,transform] duration-500 md:self-center ${stop === i ? 'opacity-100 delay-150' : `pointer-events-none opacity-0 ${stop > i ? '-translate-y-5' : 'translate-y-5'}`}`}
            >
              <h2 className="text-[30px] font-semibold leading-[1.08] tracking-[-0.01em] md:text-[46px]">{s.title}</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-white/85 md:mt-4 md:text-lg">{s.text}</p>
              {i === tur.length - 1 && (
                <Link to="/kenali-sktm" tabIndex={stop === i ? 0 : -1} className="btn-gold mt-5">
                  Teroka model 3D <ArrowRight size={18} />
                </Link>
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className={`container-x absolute inset-x-0 bottom-5 flex items-center justify-between transition-opacity duration-500 md:bottom-8 ${stop < 0 ? 'pointer-events-none opacity-0' : ''}`}>
        <div className="-ml-1.5 flex" role="group" aria-label="Hentian lawatan">
          {tur.map((s, i) => (
            <button key={s.title} type="button" onClick={() => go(i)} aria-label={s.title} aria-current={stop === i ? 'step' : undefined} className="group flex h-11 items-center px-1.5">
              <span className={`h-1.5 rounded-full transition-[width,background-color] duration-500 ${stop === i ? 'w-9 bg-gold' : 'w-4 bg-white/40 group-hover:bg-white/70'}`} />
            </button>
          ))}
        </div>
        <div className="flex gap-2.5">
          <button type="button" onClick={() => go(stop - 1)} disabled={stop <= 0} aria-label="Hentian sebelumnya" className={`${round} bg-royal-deep/75 hover:bg-royal-deep`}>
            <ArrowLeft size={20} />
          </button>
          <button type="button" onClick={() => go(stop + 1)} disabled={stop === tur.length - 1} aria-label="Hentian seterusnya" className={`${round} bg-gold text-royal-deep hover:bg-gold-light`}>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
      </div>

      <div className="container-x pointer-events-none absolute inset-x-0 top-4 flex items-center justify-between md:top-6">
        <p role="status" className={`rounded-full bg-royal-deep/75 px-4 py-2.5 text-sm font-medium transition-opacity ${state === 'loading' ? '' : 'opacity-0'}`}>
          {state === 'loading' ? 'Memuatkan model 3D' : ''}
        </p>
        <button type="button" onClick={close} className="pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-full bg-royal-deep/75 px-4 text-sm font-semibold transition-colors hover:bg-royal-deep">
          <X size={18} /> Tutup lawatan
        </button>
      </div>
    </div>
  );
}
