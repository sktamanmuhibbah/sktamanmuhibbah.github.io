import { guruBesar as gb } from '../data/sekolah';
import SectionHeading from './SectionHeading';

const Perutusan = () => (
  <section id="perutusan" className="section bg-white pb-0 md:pb-0">
    <div className="container-x">
      <SectionHeading eyebrow="Perutusan Guru Besar" title={gb.title} />
      <div className="grid gap-8 md:grid-cols-12 md:gap-12 lg:gap-16">
        <figure className="md:col-span-5 lg:col-span-4" data-fx="fade">
          <img
            src={`${import.meta.env.BASE_URL}${gb.photo}`}
            alt={`${gb.name}, ${gb.position} SK Taman Muhibbah`}
            width="560"
            height="700"
            loading="lazy"
            className="aspect-[4/5] w-full rounded-[28px] object-cover shadow-soft"
          />
          <figcaption className="mt-5 border-l-2 border-gold pl-4">
            <p className="font-serif text-xl font-semibold leading-snug text-ink">{gb.name}</p>
            <p className="mt-1 text-sm text-muted">{gb.position}, SK Taman Muhibbah</p>
          </figcaption>
        </figure>

        <div className="md:col-span-7 lg:col-span-8" data-fx="fade">
          <p className="font-serif text-xl font-semibold leading-snug text-royal md:text-2xl">
            {gb.greeting.map((g) => (
              <span key={g} className="block">{g}</span>
            ))}
          </p>
          <div className="mt-6 max-w-[68ch] space-y-5 text-[17px] leading-relaxed text-ink/85">
            {gb.message.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <p className="mt-7 text-muted">Sekian, terima kasih.</p>
        </div>
      </div>
    </div>
  </section>
);

export default Perutusan;
