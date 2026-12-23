import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ModelViewer from './ModelViewer';

// Page "Sekolah 3D": bangunan 3D, video pembinaan dan logo 3D
const base = import.meta.env.BASE_URL;

const BUILDING_VIEW = { dir: [-0.42, 0.62, 1], fit: [0.62, 0.42], minPolar: 0.12, maxPolar: 1.42, minZoom: 0.16, maxZoom: 1.9, target: [0.01, 0.02, 0.03] };
const LOGO_VIEW = { dir: [-0.35, 0.06, 1], fit: [1.1, 1.14], minPolar: 0.7, maxPolar: 2.3, minZoom: 0.5, maxZoom: 1.4, target: [0, -0.1, 0] };

const School3D = () => {
  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
    document.title = 'Sekolah 3D | SK Taman Muhibbah';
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
          <h1 className="font-serif text-[34px] font-semibold leading-[1.06] tracking-[-0.01em] text-ink md:text-[56px]">Sekolah kita dalam 3D</h1>
          <p className="mt-3 max-w-md text-muted md:mt-0">
            Seret atau guna butang anak panah untuk pusing. Klik model dahulu, kemudian guna roda tetikus untuk zum. Di telefon, cubit untuk zum.
          </p>
        </div>
        <ModelViewer
          label="Model 3D bangunan SK Taman Muhibbah"
          src={`${base}3d/bangunan-web.glb`}
          hdSrc={`${base}3d/bangunan-hd.glb`}
          hdSize="8 MB"
          poster={`${base}3d/bangunan.webp`}
          view={BUILDING_VIEW}
          className="h-[54vh] min-h-[380px] rounded-[28px] bg-[radial-gradient(90%_80%_at_50%_35%,#ffffff,#F3EEFB_60%,#E4DBF3)] md:h-[74vh]"
        />
        <p className="mt-4 max-w-2xl text-sm text-muted">
          Model diukur daripada rakaman dron sekolah. Dinding belakang dan sisi luar yang tidak kelihatan dalam rakaman adalah anggaran.
        </p>
      </section>

      <section className="bg-royal-deep text-white">
        <div className="container-x py-16 md:py-24">
          <h2 className="font-serif text-[28px] font-semibold leading-[1.1] md:text-[42px]">Dari garisan ke bangunan sebenar</h2>
          <p className="mb-8 mt-3 max-w-2xl text-white/75">Animasi 30 saat dari malam ke senja, menggunakan model 3D yang sama. Rumah dan pokok di luar kawasan sekolah adalah ilustrasi.</p>
          <video
            className="aspect-video w-full rounded-[20px] bg-black"
            src={`${base}3d/sekolah-3d.mp4`}
            poster={`${base}3d/sekolah-3d.webp`}
            controls
            playsInline
            preload="none"
          >
            Pelayar anda tidak menyokong video.
          </video>
        </div>
      </section>

      <section className="container-x grid items-center gap-8 py-16 md:grid-cols-12 md:gap-14 md:py-24">
        <div className="md:col-span-5">
          <h2 className="section-title">Logo sekolah</h2>
          <p className="mt-4 text-muted">Lencana SK Taman Muhibbah dengan cogan kata Berusaha, Berjaya, Berbakti. Seret untuk melihatnya dari semua sudut.</p>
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
      </section>
    </main>
  );
};

export default School3D;
