import { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';
import { useSite } from '../lib/data';
import { safeMapUrl } from '../lib/format';
import { supabase } from '../supabase';
import SectionHeading from './SectionHeading';

const empty = { name: '', email: '', phone: '', subject: '', message: '', website: '' };

const Contact = () => {
  const { profil } = useSite();
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [error, setError] = useState('');
  const mapUrl = safeMapUrl(profil.map_embed_url);
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profil.name + ' ' + profil.address)}`;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.website) {
      setStatus('sent'); // honeypot: bot isi medan tersembunyi
      return;
    }
    if (form.message.trim().length < 10) {
      setError('Mesej terlalu pendek (sekurang-kurangnya 10 aksara).');
      return;
    }
    if (!supabase) {
      setError('Borang belum diaktifkan. Sila hubungi sekolah melalui telefon atau e-mel.');
      return;
    }
    setStatus('sending');
    const { error: err } = await supabase.from('contact_messages').insert({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      subject: form.subject.trim(),
      message: form.message.trim(),
    });
    if (err) {
      setStatus('error');
      setError(
        err.code === 'P0001'
          ? `Terlalu banyak mesej dihantar. Cuba lagi selepas sejam atau telefon pejabat sekolah.`
          : 'Mesej gagal dihantar. Semak maklumat atau cuba lagi sebentar.'
      );
      return;
    }
    setStatus('sent');
    setForm(empty);
  };

  const info = [
    { icon: MapPin, label: 'Alamat', value: profil.address },
    { icon: Phone, label: 'Telefon', value: (profil.phone || '') + (profil.fax ? ` · Faks ${profil.fax}` : ''), href: `tel:${(profil.phone || '').replace(/[^\d+]/g, '')}` },
    { icon: Mail, label: 'E-mel', value: profil.email, href: `mailto:${profil.email}` },
    { icon: Clock, label: 'Waktu pejabat', value: profil.operatingHours },
  ];

  return (
    <section id="contact" className="section bg-gradient-to-b from-white to-lavender">
      <div className="container-x">
        <SectionHeading eyebrow="Hubungi" title="Hubungi kami" sub="Ada pertanyaan? Hantar mesej atau hubungi pejabat sekolah pada waktu operasi." />

        <div className="grid lg:grid-cols-2 gap-8" data-fx="stagger">
          <div className="space-y-6">
            <ul className="grid sm:grid-cols-2 gap-4">
              {info.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="rounded-[18px] bg-white/70 border border-line p-5">
                  <span className="flex w-10 h-10 items-center justify-center rounded-xl bg-white text-royal shadow-soft">
                    <Icon size={20} />
                  </span>
                  <p className="mt-3.5 text-xs font-semibold text-muted">{label}</p>
                  {href ? (
                    <a href={href} className="mt-1 block text-sm text-ink hover:text-royal break-words">{value}</a>
                  ) : (
                    <p className="mt-1 text-sm text-ink">{value}</p>
                  )}
                </li>
              ))}
            </ul>

            {mapUrl ? (
              <iframe
                title="Peta lokasi sekolah"
                src={mapUrl}
                className="w-full h-72 rounded-[18px] border border-line shadow-soft"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="btn-outline w-full">
                <MapPin size={18} /> Buka lokasi di Google Maps
              </a>
            )}
          </div>

          <div className="rounded-3xl border border-line bg-white p-6 shadow-soft md:p-9">
            {status === 'sent' ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <CheckCircle2 size={48} className="text-success" />
                <h3 className="mt-4 text-2xl font-semibold">Terima kasih</h3>
                <p className="mt-2 text-muted">Mesej anda telah diterima. Pihak sekolah akan menghubungi anda jika perlu.</p>
                <button className="btn-outline mt-6" onClick={() => setStatus('idle')}>Hantar mesej lain</button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4" noValidate={false}>
                <h3 className="text-2xl font-semibold">Hantar mesej</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-name" className="label">Nama penuh</label>
                    <input id="c-name" name="name" required minLength={2} maxLength={100} value={form.name} onChange={onChange} className="input" />
                  </div>
                  <div>
                    <label htmlFor="c-phone" className="label">Telefon <span className="text-muted font-normal">(pilihan)</span></label>
                    <input id="c-phone" name="phone" type="tel" maxLength={20} value={form.phone} onChange={onChange} className="input" />
                  </div>
                </div>
                <div>
                  <label htmlFor="c-email" className="label">E-mel</label>
                  <input id="c-email" name="email" type="email" required value={form.email} onChange={onChange} className="input" />
                </div>
                <div>
                  <label htmlFor="c-subject" className="label">Perkara</label>
                  <input id="c-subject" name="subject" required minLength={2} maxLength={150} value={form.subject} onChange={onChange} className="input" />
                </div>
                <div>
                  <label htmlFor="c-message" className="label">Mesej</label>
                  <textarea id="c-message" name="message" required rows={5} maxLength={2000} value={form.message} onChange={onChange} className="input resize-y" />
                </div>
                {/* Honeypot anti-spam: disembunyikan daripada manusia */}
                <div className="hidden" aria-hidden="true">
                  <label>Laman web<input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={onChange} /></label>
                </div>
                {error && <p className="text-sm text-danger" role="alert">{error}</p>}
                <button type="submit" className="btn-royal w-full disabled:opacity-50 disabled:hover:translate-y-0" disabled={status === 'sending'}>
                  <Send size={18} /> {status === 'sending' ? 'Menghantar…' : 'Hantar mesej'}
                </button>
                <p className="text-xs text-muted">Maklumat anda hanya digunakan untuk membalas pertanyaan ini.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
