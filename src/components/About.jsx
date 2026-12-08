import { Eye, Target, Check } from 'lucide-react';
import { useSite } from '../lib/data';
import SectionHeading from './SectionHeading';

const About = () => {
  const { visi_misi: vm } = useSite();

  return (
    <section id="about" className="section bg-white">
      <div className="container-x">
        <SectionHeading eyebrow="Profil Sekolah" title="Visi, misi dan hala tuju" />

        <div className="grid lg:grid-cols-5 gap-6" data-fx="stagger">
          <div className="lg:col-span-2 rounded-xl bg-primary text-white p-8">
            <Eye size={28} className="text-amber-300" />
            <h3 className="mt-4 text-xl font-bold">Visi</h3>
            <p className="mt-3 text-lg leading-relaxed text-white/90">{vm.vision}</p>
          </div>

          <div className="lg:col-span-3 rounded-xl border border-line p-8">
            <Target size={28} className="text-accent" />
            <h3 className="mt-4 text-xl font-bold">Misi</h3>
            <ul className="mt-4 space-y-3">
              {(vm.mission || []).map((m, i) => (
                <li key={i} className="flex gap-3">
                  <Check size={18} className="mt-0.5 shrink-0 text-success" />
                  <span className="text-muted">{m}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {vm.objectives?.length > 0 && (
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4" data-fx="stagger">
            {vm.objectives.map((o, i) => (
              <div key={i} className="rounded-xl bg-surface p-5">
                <span className="font-display text-2xl font-bold text-primary/30">0{i + 1}</span>
                <p className="mt-2 text-sm text-ink">{o}</p>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
};

export default About;
