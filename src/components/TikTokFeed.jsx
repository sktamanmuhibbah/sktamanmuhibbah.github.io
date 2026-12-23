import { useEffect, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import { useSite } from '../lib/data';
import { tiktokHandle } from '../lib/format';
import SectionHeading from './SectionHeading';
import TikTokIcon from './TikTokIcon';

// Embed profil rasmi TikTok. Hanya dimuatkan selepas pelawat menekan butang,
// supaya muka depan kekal ringan dan TikTok tidak menjejak semua pelawat.
const TikTokFeed = () => {
  const { profil } = useSite();
  const handle = tiktokHandle(profil.tiktok);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!open || loaded) return undefined;
    const t = setTimeout(() => setSlow(true), 10000);
    return () => clearTimeout(t);
  }, [open, loaded]);

  if (!handle) return null;
  const url = `https://www.tiktok.com/@${handle}`;

  return (
    <section id="tiktok" className="section bg-white pt-0 md:pt-0">
      <div className="container-x grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <SectionHeading
            eyebrow="TikTok"
            title="Video sekolah di TikTok"
            sub="Rakaman majlis, program dan aktiviti murid di akaun TikTok sekolah."
          />
          <a href={url} target="_blank" rel="noopener noreferrer" className="btn-pill bg-black text-white hover:bg-neutral-800">
            <TikTokIcon size={18} /> Ikuti @{handle}
          </a>
        </div>

        <div className="w-full max-w-[500px] lg:justify-self-end">
          <div className="relative h-[455px] sm:h-[496px] rounded-[20px] overflow-hidden border border-line bg-white shadow-soft">
            {open && !(slow && !loaded) && (
              <iframe
                title={`Video TikTok ${profil.name}`}
                src={`https://www.tiktok.com/embed/@${handle}`}
                className="block w-full h-full border-0"
                allow="encrypted-media; fullscreen"
                allowFullScreen
                onLoad={() => setLoaded(true)}
              />
            )}
            {!open && (
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="group absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center text-white bg-[linear-gradient(160deg,#3B0F7A_0%,#1C0A3A_70%)]"
              >
                <span className="w-16 h-16 rounded-full bg-gold text-royal-deep flex items-center justify-center transition-transform group-hover:scale-105">
                  <Play size={28} fill="currentColor" className="ml-1" />
                </span>
                <span className="font-serif text-2xl font-semibold">Lihat video terkini</span>
                <span className="text-sm text-white/80 max-w-xs">
                  Paparan dimuatkan daripada TikTok selepas ditekan dan tertakluk pada dasar privasi TikTok.
                </span>
              </button>
            )}
            {open && slow && !loaded && (
              <a href={url} target="_blank" rel="noopener noreferrer" className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                <TikTokIcon size={32} />
                <span className="font-semibold text-ink">Video tidak dapat dipaparkan di sini</span>
                <span className="inline-flex items-center gap-2 text-sm text-royal">Buka di TikTok <ExternalLink size={16} /></span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TikTokFeed;
