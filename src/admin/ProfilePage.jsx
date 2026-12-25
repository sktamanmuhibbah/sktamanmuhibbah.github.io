import { useEffect, useState } from 'react';
import { Loader2, Plus, X } from 'lucide-react';
import { supabase } from '../supabase';
import { fallbackProfile, fallbackStatistik, fallbackVisiMisi, mergeVisiMisi } from '../data/sampleData';
import { Field, ImageField, PageHeader, useToast } from './ui';
import { errorMessage, removeImage } from './upload';
import CrudPage from './CrudPage';
import { STAFF } from './config';

const TABS = [
  { id: 'profil', label: 'Maklumat sekolah' },
  { id: 'visi_misi', label: 'Visi & misi' },
  { id: 'pentadbir', label: 'Guru & staf' },
  { id: 'statistik', label: 'Statistik' },
];

// Simpan satu rekod site_content ikut slug (update jika wujud, insert jika belum)
async function saveContent(slug, content) {
  const { data: existing, error: e1 } = await supabase.from('site_content').select('id').eq('slug', slug).maybeSingle();
  if (e1) throw e1;
  const { error } = existing
    ? await supabase.from('site_content').update({ content, published: true }).eq('id', existing.id)
    : await supabase.from('site_content').insert({ slug, content, published: true });
  if (error) throw error;
}

function useContent(slug, fallback, merge = (saved) => ({ ...fallback, ...(saved || {}) })) {
  const [value, setValue] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setError(null);
    supabase
      .from('site_content')
      .select('content')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data, error: err }) => {
        if (!active) return;
        // Jangan isi borang dengan data asal bila bacaan gagal: Simpan akan menimpa maklumat sebenar
        if (err) setError(err);
        else setValue(merge(data?.content));
      });
    return () => {
      active = false;
    };
  }, [slug, attempt]); // eslint-disable-line react-hooks/exhaustive-deps
  return [value, setValue, { error, retry: () => setAttempt((n) => n + 1) }];
}

function ContentLoading({ error, retry }) {
  if (!error) return <Loader2 className="animate-spin text-muted" />;
  return (
    <div className="rounded-xl border border-line bg-white p-6" role="alert">
      <p className="font-semibold">Maklumat gagal dimuatkan</p>
      <p className="mt-1 text-sm text-muted">{errorMessage(error)} Borang tidak dibuka supaya maklumat sedia ada tidak tertimpa.</p>
      <button type="button" className="btn-secondary mt-4" onClick={retry}>Cuba lagi</button>
    </div>
  );
}

function SaveBar({ saving }) {
  return (
    <div className="mt-6 flex justify-end">
      <button className="btn-primary" disabled={saving}>
        {saving && <Loader2 size={16} className="animate-spin" />} Simpan
      </button>
    </div>
  );
}

function ProfilTab() {
  const toast = useToast();
  const [v, setV, status] = useContent('profil', fallbackProfile);
  const [saving, setSaving] = useState(false);
  const [oldPaths] = useState({});
  if (!v) return <ContentLoading {...status} />;
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));

  const fields = [
    { name: 'name', label: 'Nama sekolah', required: true },
    { name: 'code', label: 'Kod sekolah', required: true },
    { name: 'slogan', label: 'Slogan' },
    { name: 'established', label: 'Tahun ditubuhkan', type: 'number' },
    { name: 'intro', label: 'Ayat pengenalan (banner utama)', type: 'textarea', max: 250, full: true },
    { name: 'address', label: 'Alamat', type: 'textarea', rows: 2, required: true, full: true },
    { name: 'phone', label: 'Telefon', required: true },
    { name: 'fax', label: 'Faks' },
    { name: 'email', label: 'E-mel', type: 'email', required: true },
    { name: 'operatingHours', label: 'Waktu pejabat' },
    { name: 'ppd', label: 'PPD' },
    { name: 'facebook', label: 'Pautan page Facebook', type: 'url', placeholder: 'https://www.facebook.com/...', help: 'Mesti page awam. Feed dipaparkan di laman utama.' },
    { name: 'tiktok', label: 'Pautan TikTok', type: 'url', placeholder: 'https://www.tiktok.com/@namaakaun', help: 'Mesti akaun awam. Kosongkan untuk sembunyikan bahagian TikTok.' },
    {
      name: 'hero_video_url',
      label: 'Pautan video latar banner (MP4, pilihan)',
      type: 'url',
      full: true,
      help: 'Video drone/sekolah yang bermain senyap di banner. Biarkan kosong untuk guna fail video/hero.mp4 dalam projek. Gambar banner di atas dijadikan paparan awal semasa video dimuat.',
    },
    {
      name: 'map_embed_url',
      label: 'Pautan embed Google Maps',
      type: 'url',
      full: true,
      help: 'Google Maps → cari sekolah → Kongsi → Benamkan peta → salin pautan dalam src="..." sahaja (bermula https://www.google.com/maps/embed).',
    },
  ];

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveContent('profil', v);
      for (const p of Object.values(oldPaths)) await removeImage(p);
      toast('Maklumat sekolah disimpan.');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
    setSaving(false);
  };

  const imageProps = (key, folder) => ({
    url: v[`${key}_url`],
    folder,
    onUploaded: ({ url, path }) => {
      if (v[`${key}_path`]) oldPaths[key] = v[`${key}_path`];
      setV((s) => ({ ...s, [`${key}_url`]: url, [`${key}_path`]: path }));
    },
    onClear: () => {
      if (v[`${key}_path`]) oldPaths[key] = v[`${key}_path`];
      setV((s) => ({ ...s, [`${key}_url`]: '', [`${key}_path`]: '' }));
    },
  });

  return (
    <form onSubmit={submit}>
      <div className="bg-white rounded-xl border border-line p-5 sm:p-6 grid sm:grid-cols-2 gap-5">
        <ImageField label="Logo sekolah (PNG lutsinar disyorkan)" aspect="aspect-square" {...imageProps('logo', 'site')} />
        <ImageField label="Gambar banner utama (landskap, contoh bangunan sekolah)" aspect="aspect-video" {...imageProps('hero_image', 'site')} />
        {fields.map((f) => (
          <Field key={f.name} field={f} value={v[f.name]} onChange={(val) => set(f.name, val)} />
        ))}
      </div>
      <SaveBar saving={saving} />
    </form>
  );
}

function ListEditor({ label, items, onChange }) {
  return (
    <div className="sm:col-span-2">
      <p className="label">{label}</p>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className="flex gap-2">
            <input
              className="input"
              value={it}
              onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
            />
            <button type="button" className="p-2 text-danger rounded hover:bg-red-50" aria-label="Buang" onClick={() => onChange(items.filter((_, j) => j !== i))}>
              <X size={18} />
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="btn-ghost mt-2" onClick={() => onChange([...items, ''])}>
        <Plus size={16} /> Tambah baris
      </button>
    </div>
  );
}

function VisiMisiTab() {
  const toast = useToast();
  const [v, setV, status] = useContent('visi_misi', fallbackVisiMisi, mergeVisiMisi);
  const [saving, setSaving] = useState(false);
  if (!v) return <ContentLoading {...status} />;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveContent('visi_misi', {
        vision: v.vision,
        mission: v.mission.map((s) => s.trim()).filter(Boolean),
        culture: v.culture.map((s) => s.trim()).filter(Boolean),
        objectives: v.objectives.map((s) => s.trim()).filter(Boolean),
      });
      toast('Visi & misi disimpan.');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
    setSaving(false);
  };

  return (
    <form onSubmit={submit}>
      <div className="bg-white rounded-xl border border-line p-5 sm:p-6 grid sm:grid-cols-2 gap-5">
        <Field field={{ name: 'vision', label: 'Visi', type: 'textarea', required: true, full: true }} value={v.vision} onChange={(x) => setV({ ...v, vision: x })} />
        <ListEditor label="Misi" items={v.mission} onChange={(x) => setV({ ...v, mission: x })} />
        <ListEditor label="Budaya" items={v.culture} onChange={(x) => setV({ ...v, culture: x })} />
        <ListEditor label="Objektif (tulis: Tajuk: penerangan)" items={v.objectives} onChange={(x) => setV({ ...v, objectives: x })} />
      </div>
      <SaveBar saving={saving} />
    </form>
  );
}

function StatistikTab() {
  const toast = useToast();
  const [v, setV, status] = useContent('statistik', fallbackStatistik);
  const [saving, setSaving] = useState(false);
  if (!v) return <ContentLoading {...status} />;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveContent('statistik', {
        murid: Number(v.murid) || 0,
        guru: Number(v.guru) || 0,
        kelas: Number(v.kelas) || 0,
        tahun: Number(v.tahun) || new Date().getFullYear(),
      });
      toast('Statistik disimpan.');
    } catch (err) {
      toast(errorMessage(err), 'error');
    }
    setSaving(false);
  };

  return (
    <form onSubmit={submit}>
      <div className="bg-white rounded-xl border border-line p-5 sm:p-6 grid sm:grid-cols-2 gap-5">
        {[
          ['murid', 'Bilangan murid'],
          ['guru', 'Bilangan guru'],
          ['kelas', 'Bilangan kelas'],
          ['tahun', 'Tahun data'],
        ].map(([k, l]) => (
          <Field key={k} field={{ name: k, label: l, type: 'number', required: true }} value={v[k]} onChange={(x) => setV({ ...v, [k]: x })} />
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">Seksyen statistik disembunyikan jika semua nilai 0.</p>
      <SaveBar saving={saving} />
    </form>
  );
}

export default function ProfilePage() {
  const [tab, setTab] = useState('profil');
  return (
    <div>
      <PageHeader title="Profil Sekolah" sub="Maklumat ini dipaparkan di banner, header, footer dan bahagian Hubungi." />
      <div className="flex gap-1 overflow-x-auto mb-6 border-b border-line">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px ${
              tab === t.id ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'profil' && <ProfilTab />}
      {tab === 'visi_misi' && <VisiMisiTab />}
      {tab === 'pentadbir' && <CrudPage config={STAFF} embedded />}
      {tab === 'statistik' && <StatistikTab />}
    </div>
  );
}
