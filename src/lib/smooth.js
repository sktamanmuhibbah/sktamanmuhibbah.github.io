// Lenis (scroll lembut) + GSAP ScrollTrigger. Kedua-duanya percuma.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function startSmoothScroll() {
  if (prefersReducedMotion()) return () => {};
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  window.__lenis = lenis; // digunakan oleh scrollToId()
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    window.__lenis = null;
  };
}

export { gsap, ScrollTrigger };
