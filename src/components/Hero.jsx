import { useEffect, useState } from 'react';
import { ArrowRight, Megaphone } from 'lucide-react';
import { useSite, usePublishedList } from '../lib/data';
import { safeHttpUrl, scrollToId } from '../lib/format';
import { Link } from 'react-router-dom';
import SplitWords from './SplitWords';

const Hero = () => {
  const { profil } = useSite();
  const heroImg = safeHttpUrl(profil.hero_image_url);
  // Video latar: pautan dari panel admin, atau fail video/hero.mp4 dalam projek
  const videoSrc = safeHttpUrl(profil.hero_video_url) || `${import.meta.env.BASE_URL}video/hero.mp4`;
  const poster = heroImg || `${import.meta.env.BASE_URL}video/hero-poster.jpg`;
  const [videoOk, setVideoOk] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    setReduceMotion(mq.matches);
    const on = (e) => setReduceMotion(e.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);

  useEffect(() => {
    setVideoOk(true);
  }, [videoSrc]);

  const showVideo = videoOk && !reduceMotion;
  const hasMedia = showVideo || heroImg;
  const { rows: pinned } = usePublishedList('news', {
    order: 'date',
    limit: 1,
    extra: (q) => q.eq('is_pinned', true),
  });
  const notice = pinned[0];

  return (
    <section id="hero" className="relative pt-16">
      <div className="relative min-h-[70vh] flex items-end md:items-center overflow-hidden bg-primary">
        {hasMedia ? (
          <>
            <div className="absolute inset-x-0 -top-[10%] h-[120%]" data-fx="parallax">
            {heroImg && <img src={heroImg} alt="" className="absolute inset-0 w-full h-full object-cover" fetchpriority="high" />}
            {showVideo && (
              <video
                key={videoSrc}
                className="absolute inset-0 w-full h-full object-cover"
                src={videoSrc}
                poster={poster}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden="true"
                onError={() => setVideoOk(false)}
              />
            )}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[#1F1A2E]/85 via-[#1F1A2E]/55 to-[#1F1A2E]/20" />
          </>
        ) : (
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)',
              backgroundSize: '22px 22px',
            }}
          />
        )}

        <div className="relative container-x w-full py-16 md:py-24">
          <div className="max-w-2xl text-white">
            <p data-fx="hero-fade" className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide mb-5">
              {profil.code}
            </p>
            <h1 className="text-[34px] leading-[1.1] md:text-6xl font-bold" data-fx="hero-words">
              <SplitWords text={`Selamat datang ke ${profil.name}`} />
            </h1>
            <p data-fx="hero-fade" className="mt-5 text-base md:text-lg text-white/85 max-w-xl">{profil.intro}</p>
            <div data-fx="hero-fade" className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => scrollToId('news')} className="btn bg-white text-primary hover:bg-primary-tint">
                Berita terkini <ArrowRight size={18} />
              </button>
              <button onClick={() => scrollToId('contact')} className="btn border border-white/60 text-white hover:bg-white/10">
                Hubungi sekolah
              </button>
            </div>
          </div>
        </div>
      </div>

      {notice && (
        <div className="bg-accent-light border-b border-amber-200">
          <div className="container-x py-3 flex items-center gap-3 text-sm">
            <Megaphone size={18} className="text-warning shrink-0" />
            <span className="font-semibold text-warning shrink-0">Pengumuman:</span>
            <Link to={`/berita/${notice.slug}`} className="text-ink hover:underline truncate">
              {notice.title}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
};

export default Hero;
