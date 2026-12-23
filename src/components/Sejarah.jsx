import { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { sejarah, sekolahAsal } from '../data/sekolah';

/*
  Video 3D dengan garis masa sejarah.
  Setiap peristiwa dipadankan dengan satu detik dalam video: ia menyala bila video
  sampai ke situ, dan klik pada peristiwa memainkan video dari detik itu.
*/
const base = import.meta.env.BASE_URL;

const Sejarah = () => {
  const video = useRef(null);
  const [active, setActive] = useState(-1);
  const [pct, setPct] = useState(0);

  const sync = () => {
    const { currentTime: t, duration } = video.current;
    let i = sejarah.length - 1;
    while (i > 0 && t < sejarah[i].at) i -= 1;
    setActive(i);
    // Garis bergerak sekata di antara dua peristiwa, bukan ikut saat sebenar
    const from = sejarah[i].at;
    const to = sejarah[i + 1]?.at ?? duration ?? 30;
    setPct(((i + Math.min(1, (t - from) / (to - from || 1))) / sejarah.length) * 100);
  };

  const jump = (at) => {
    const v = video.current;
    v.currentTime = at;
    v.play().catch(() => {});
    const top = v.getBoundingClientRect().top;
    if (top < 64) {
      const y = window.scrollY + top - 84;
      if (window.__lenis) window.__lenis.scrollTo(y);
      else window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <section id="sejarah" className="bg-royal-deep text-white">
      <div className="container-x py-16 md:py-24">
        <h2 className="font-serif text-[28px] font-semibold leading-[1.1] md:text-[42px]">Dari garisan ke bangunan sebenar</h2>
        <p className="mb-8 mt-3 max-w-2xl text-white/75">Suasana SK Taman Muhibbah yang indah.</p>
        <video
          ref={video}
          className="aspect-video w-full rounded-[20px] bg-black"
          src={`${base}3d/sekolah-3d.mp4`}
          poster={`${base}3d/sekolah-3d.webp`}
          controls
          playsInline
          preload="none"
          onPlay={sync}
          onTimeUpdate={sync}
          onSeeked={sync}
        >
          Pelayar anda tidak menyokong video.
        </video>

        <div className="mt-14 md:mt-20">
          <h2 className="font-serif text-[28px] font-semibold leading-[1.1] md:text-[42px]">Sejarah sekolah</h2>
          <p className="mt-3 max-w-2xl text-white/75">
            Garis masa ini bergerak bersama video. Tekan mana-mana peristiwa untuk memainkan video dari situ.
          </p>
        </div>

        <div className="relative mt-10">
          <div aria-hidden="true" className="absolute bottom-0 left-[9px] top-0 w-0.5 bg-white/20 md:bottom-auto md:left-0 md:right-0 md:top-[9px] md:h-0.5 md:w-auto">
            <div className="w-full bg-gold md:hidden" style={{ height: `${pct}%` }} />
            <div className="hidden h-full bg-gold md:block" style={{ width: `${pct}%` }} />
          </div>
          <ol className="relative grid gap-8 md:grid-cols-4 md:gap-6">
            {sejarah.map((s, i) => {
              const on = i <= active;
              return (
                <li key={s.date}>
                  <button
                    type="button"
                    onClick={() => jump(s.at)}
                    aria-current={i === active ? 'step' : undefined}
                    aria-label={`${s.date}: ${s.title}. ${s.text} Mainkan video dari sini.`}
                    className="group block w-full rounded-lg pl-9 text-left md:pl-0 md:pr-4"
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 h-5 w-5 rounded-full border-2 transition-colors duration-300 md:static md:block ${
                        on ? 'border-gold bg-gold' : 'border-white/50 bg-royal-deep group-hover:border-gold'
                      }`}
                    />
                    <span className={`block font-serif text-2xl font-semibold leading-tight transition-colors duration-300 md:mt-5 ${i === active ? 'text-gold-light' : 'text-white'}`}>
                      {s.date}
                    </span>
                    <span className="mt-2 block font-semibold text-white">{s.title}</span>
                    <span className="mt-1.5 block text-[15px] leading-relaxed text-white/75">{s.text}</span>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-gold-light group-hover:underline">
                      <Play size={14} /> Main dari sini
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-14 grid gap-10 border-t border-white/15 pt-10 md:mt-20 md:grid-cols-2 md:gap-16 md:pt-14">
          <div>
            <h3 className="text-2xl font-semibold">Murid perintis dari tiga sekolah</h3>
            <p className="mt-3 max-w-[60ch] leading-relaxed text-white/75">
              Pada awal persekolahan, 492 orang murid didatangkan dari tiga buah sekolah:
            </p>
            <div className="mt-6 flex items-stretch">
              <ul className="space-y-2.5">
                {sekolahAsal.map((s) => (
                  <li key={s} className="flex h-11 items-center rounded-full bg-white/10 px-4 text-sm font-medium">{s}</li>
                ))}
              </ul>
              <svg aria-hidden="true" viewBox="0 0 60 152" preserveAspectRatio="none" className="w-10 shrink-0 text-gold sm:w-16">
                <path d="M0 22C36 22 24 76 60 76M0 76H60M0 130C36 130 24 76 60 76" fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </svg>
              <p className="self-center font-serif text-lg font-semibold leading-tight text-gold-light sm:text-2xl">
                SK Taman
                <br />
                Muhibbah
              </p>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-semibold">Asal usul nama</h3>
            <p className="mt-3 max-w-[60ch] leading-relaxed text-white/75">
              Nama Sekolah Kebangsaan Taman Muhibbah diambil sempena nama kawasan perumahan tempat sekolah ini terletak, iaitu Taman Muhibbah.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Sejarah;
