import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ModelViewer from './ModelViewer';
import Sejarah from './Sejarah';
import PelanSekolah from './PelanSekolah';
import { lambangLogo, warnaLogo } from '../data/sekolah';
import { bangunan, namaTempat } from '../data/tur';
import { scrollToId } from '../lib/format';

// Page "Kenali SKTM": bangunan 3D, video dengan sejarah sekolah, pelan lokasi dan maksud logo
const base = import.meta.env.BASE_URL;

const BUILDING_VIEW = { dir: [-0.42, 0.62, 1], fit: [0.62, 0.42], minPolar: 0.12, maxPolar: 1.42, minZoom: 0.16, maxZoom: 1.9, target: [0.01, 0.02, 0.03] };
const LOGO_VIEW = { dir: [-0.35, 0.06, 1], fit: [1.1, 1.14], minPolar: 0.7, maxPolar: 2.3, minZoom: 0.5, maxZoom: 1.4, target: [0, -0.1, 0] };

const JUMP = [
  ['Video dan sejarah', 'sejarah'],
  ['Pelan lokasi', 'pelan'],
  ['Maksud logo', 'logo'],
];

const School3D = () => {
  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
    document.title = 'Kenali SKTM | SK Taman Muhibbah';
    return () => {
      document.title = 'SK Taman Muhibbah | Portal Rasmi';
    };
  }, []);

  return (
    <main className="bg-white pt-16">
      <section className="container-x pb-16 pt-8 md:pb-24 md:pt-12">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-royal hover:underline">
          <ArrowLeft size={16} /> Kembali ke laman utama
        </Link>
        <div className="mb-8 mt-6 md:flex md:items-end md:justify-between md:gap-10">
          <h1 className="font-serif text-[34px] font-semibold leading-[1.06] tracking-[-0.01em] text-ink md:text-[56px]">Kenali SKTM</h1>
          <p className="mt-3 max-w-md text-muted md:mt-0">
            Seret bangunan 3D di bawah atau guna butang anak panah untuk pusing. Klik model dahulu, kemudian guna roda tetikus untuk zum. Di telefon, cubit untuk zum. Pusing atau zum masuk untuk melihat lebih banyak nama tempat.
          </p>
        </div>
        <nav className="mb-8 flex flex-wrap gap-2" aria-label="Kandungan laman ini">
          {JUMP.map(([label, id]) => (
            <button key={id} type="button" onClick={() => scrollToId(id)} className="min-h-[44px] rounded-full border border-line px-4 text-sm font-medium text-royal transition-colors duration-300 hover:border-royal">
              {label}
            </button>
          ))}
        </nav>
        <ModelViewer
          label="Model 3D bangunan SK Taman Muhibbah"
          src={`${base}3d/bangunan-web.glb`}
          hdSrc={`${base}3d/bangunan-hd.glb`}
          hdSize="8 MB"
          poster={`${base}3d/bangunan.webp`}
          view={BUILDING_VIEW}
          labels={namaTempat}
          solids={bangunan}
          className="h-[54vh] min-h-[380px] rounded-[28px] bg-[radial-gradient(90%_80%_at_50%_35%,#ffffff,#F3EEFB_60%,#E4DBF3)] md:h-[74vh]"
        />
        <p className="mt-4 max-w-2xl text-sm text-muted">
          Model diukur daripada rakaman dron sekolah. Dinding belakang dan sisi luar yang tidak kelihatan dalam rakaman adalah anggaran.
        </p>
      </section>

      <Sejarah />
      <PelanSekolah />

      <section id="logo" className="container-x py-16 md:py-24">
        <div className="grid items-center gap-8 md:grid-cols-12 md:gap-14">
          <div className="md:col-span-5">
            <h2 className="section-title">Maksud logo sekolah</h2>
            <p className="mt-4 text-muted">
              Logo SK Taman Muhibbah diilhamkan oleh Sani Rasid bin Arshad. Setiap lambang dan warnanya mewakili nilai teras serta aspirasi sekolah.
            </p>
            <p className="mt-3 text-muted">Seret logo untuk melihatnya dari semua sudut.</p>
          </div>
          <ModelViewer
            lit
            label="Model 3D logo SK Taman Muhibbah"
            src={`${base}3d/logo-web.glb`}
            hdSrc={`${base}3d/logo-hd.glb`}
            hdSize="1.7 MB"
            poster={`${base}3d/logo.webp`}
            view={LOGO_VIEW}
            className="h-[420px] rounded-[28px] bg-lavender md:col-span-7 md:h-[560px]"
          />
        </div>

        <h3 className="mt-14 text-2xl font-semibold text-ink md:mt-20">Lambang dan bentuk</h3>
        <ul className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {lambangLogo.map((l) => (
            <li key={l.title} className="flex items-center gap-5">
              <img src={`${base}${l.img}`} alt="" width="112" height="112" loading="lazy" className="h-24 w-24 shrink-0 rounded-full object-cover ring-1 ring-line md:h-28 md:w-28" />
              <div>
                <p className="text-lg font-semibold text-ink">{l.title}</p>
                <p className="mt-1 text-muted">{l.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <h3 className="mt-14 text-2xl font-semibold text-ink">Maksud warna</h3>
        <ul className="mt-6 grid gap-8 md:grid-cols-3 md:gap-10">
          {warnaLogo.map((w) => (
            <li key={w.title}>
              <span aria-hidden="true" className="block h-16 rounded-2xl md:h-20" style={{ background: w.color }} />
              <p className="mt-4 text-lg font-semibold text-ink">{w.title}</p>
              <p className="mt-1 text-muted">{w.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
};

export default School3D;
