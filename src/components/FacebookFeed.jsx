import { useEffect, useRef, useState } from 'react';
import { Facebook, ExternalLink } from 'lucide-react';
import { useSite } from '../lib/data';
import { safeHttpUrl } from '../lib/format';
import SectionHeading from './SectionHeading';

// Facebook Page Plugin (iframe rasmi Meta). Tiada App ID atau token diperlukan.
const FacebookFeed = () => {
  const { profil } = useSite();
  const fbUrl = safeHttpUrl(profil.facebook);
  const boxRef = useRef(null);
  const [width, setWidth] = useState(340);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => setWidth(Math.max(180, Math.min(500, Math.floor(el.clientWidth))));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Muatkan feed hanya bila pelawat menghampiri bahagian ini
  useEffect(() => {
    const el = boxRef.current;
    if (!el || near) return undefined;
    const io = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && setNear(true),
      { rootMargin: '800px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [fbUrl, near]);

  // Kiraan 10 saat bermula selepas feed mula dimuat, bukan semasa laman dibuka
  useEffect(() => {
    if (!near || loaded) return undefined;
    const t = setTimeout(() => setFailed(true), 10000);
    return () => clearTimeout(t);
  }, [near, loaded]);

  if (!fbUrl) return null;

  const src =
    'https://www.facebook.com/plugins/page.php?' +
    new URLSearchParams({
      href: fbUrl,
      tabs: 'timeline',
      width: String(width),
      height: '600',
      small_header: 'false',
      adapt_container_width: 'true',
      hide_cover: 'false',
      show_facepile: 'false',
      locale: 'ms_MY',
    }).toString();

  return (
    <section id="facebook" className="section bg-white">
      <div className="container-x grid lg:grid-cols-2 gap-10 items-start">
        <div>
          <SectionHeading
            eyebrow="Media Sosial"
            title="Terkini di Facebook"
            sub="Gambar dan makluman harian sekolah dikongsi di halaman Facebook rasmi kami. Ikuti kami supaya tidak terlepas sebarang berita."
          />
          <a href={fbUrl} target="_blank" rel="noopener noreferrer" className="btn-pill bg-[#1877F2] text-white hover:bg-[#166FE5]">
            <Facebook size={18} /> Ikuti kami di Facebook
          </a>
        </div>

        <div ref={boxRef} className="w-full max-w-[500px] lg:justify-self-end">
          {failed && !loaded ? (
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="card flex items-center gap-4 p-6 bg-white"
            >
              <div className="w-12 h-12 rounded-full bg-[#1877F2] flex items-center justify-center">
                <Facebook className="text-white" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-ink">Facebook {profil.name}</p>
                <p className="text-sm text-muted">Kandungan Facebook tidak dapat dipaparkan dalam pelayar ini. Tekan untuk buka di Facebook.</p>
              </div>
              <ExternalLink size={18} className="text-muted" />
            </a>
          ) : (
            <div className="rounded-[20px] overflow-hidden border border-line bg-white shadow-soft" style={{ height: 600 }}>
              {near && (
                <iframe
                  key={width}
                  title={`Kandungan Facebook ${profil.name}`}
                  src={src}
                  width={width}
                  height="600"
                  style={{ border: 'none', overflow: 'hidden', width: '100%' }}
                  scrolling="no"
                  allow="encrypted-media"
                  onLoad={() => setLoaded(true)}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default FacebookFeed;
