import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Megaphone, Rotate3d } from 'lucide-react';
import { useSite, usePublishedList } from '../lib/data';
import { safeHttpUrl, scrollToId } from '../lib/format';
import { Link } from 'react-router-dom';
import SplitWords from './SplitWords';
import DroneTur, { bolehTur } from './DroneTur';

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
  // Lawatan 3D sepadan dengan video asal sahaja; gambar atau video lain guna banner biasa
  const [tur] = useState(bolehTur);
  const showTur = tur && showVideo && !heroImg && !safeHttpUrl(profil.hero_video_url);
  const [lawat, setLawat] = useState(false);
  const tutup = useCallback(() => setLawat(false), []);
  const media = useRef(null);
  const intro = useRef(null);
  const { rows: pinned } = usePublishedList('news', {
    order: 'date',
    limit: 1,
    extra: (q) => q.eq('is_pinned', true),
  });
  const notice = pinned[0];

  const teks = (
    <div className="max-w-3xl text-white">
      <p data-fx="hero-fade" className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-[0.04em] backdrop-blur-sm mb-6">
        <span className="w-1.5 h-1.5 rounded-full bg-gold" aria-hidden="true" />
        {profil.code}
      </p>
      <h1 className="text-[36px] leading-[1.06] md:text-[64px] md:leading-[1.04] font-semibold tracking-[-0.01em]" data-fx="hero-words">
        <SplitWords text="Selamat datang ke" />{' '}
        <em className="italic font-medium text-gold-light">
          <SplitWords text={profil.name} />
        </em>
      </h1>
      <p data-fx="hero-fade" className="mt-5 text-base md:text-lg text-white/85 max-w-xl">{profil.intro}</p>
      <div data-fx="hero-fade" className="mt-8 flex flex-wrap gap-3">
        <button onClick={() => scrollToId('news')} className="btn-gold">
          Berita terkini <ArrowRight size={18} />
        </button>
        {showTur ? (
          <button onClick={() => setLawat(true)} className="btn-glass">
            <Rotate3d size={18} /> Lawat sekolah 3D
          </button>
        ) : (
          <Link to="/kenali-sktm" className="btn-glass">
            <Rotate3d size={18} /> Lawat sekolah 3D
          </Link>
        )}
        <button onClick={() => scrollToId('contact')} className="btn-glass">
          Hubungi sekolah
        </button>
      </div>
    </div>
  );
  const pengumuman = notice && (
    <div className="flex items-center gap-3 rounded-2xl border border-gold/40 bg-white/90 px-4 py-3 shadow-soft backdrop-blur-xl text-sm">
      <span className="w-9 h-9 shrink-0 rounded-xl bg-gold-soft text-gold-text flex items-center justify-center">
        <Megaphone size={18} />
      </span>
      <span className="font-semibold text-gold-text shrink-0">Pengumuman</span>
      <Link to={`/berita/${notice.slug}`} className="flex-1 min-w-0 truncate font-medium text-ink hover:text-royal">
        {notice.title}
      </Link>
      <ArrowRight size={18} className="hidden sm:block shrink-0 text-gold" />
    </div>
  );

  if (showTur) {
    return (
      <section id="hero" className="relative h-[100svh] min-h-[600px] bg-royal-deep">
        <div className={`inset-0 overflow-hidden bg-royal-deep ${lawat ? 'fixed z-[70]' : 'absolute'}`}>
          <div ref={media} className="absolute inset-0 will-change-transform">
            <video
              className="absolute inset-0 h-full w-full object-cover"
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
          </div>
          <div ref={intro} className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-t from-royal-deep/[.88] via-royal/55 to-royal-deep/[.12] md:bg-gradient-to-r" />
            <div className="container-x relative flex h-full flex-col justify-end pb-6 pt-20 md:justify-center md:pb-24">
              {teks}
              {pengumuman && <div className="mt-7 md:absolute md:inset-x-6 md:bottom-8 md:mt-0 lg:inset-x-8">{pengumuman}</div>}
            </div>
          </div>
          {lawat && <DroneTur media={media} intro={intro} onClose={tutup} />}
        </div>
      </section>
    );
  }

  return (
    <section id="hero" className="relative pt-16">
      <div className="relative min-h-[70vh] flex items-end md:items-center overflow-hidden bg-royal">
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
            <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-royal-deep/[.88] via-royal/55 to-royal-deep/[.12]" />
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
          {teks}
        </div>
      </div>

      {notice && (
        <div className="relative z-10 container-x -mt-7 md:-mt-12">
          {pengumuman}
        </div>
      )}
    </section>
  );
};

export default Hero;
