import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Search, Pencil, Trash2, ArrowLeft, Loader2, ExternalLink, Upload, ImageIcon } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { ConfirmDialog, Field, ImageField, PageHeader, StatusBadge, useToast } from './ui';
import { errorMessage, removeImage, uploadImage } from './upload';

const PAGE = 20;
const READONLY = ['id', 'created_at', 'updated_at', 'created_by'];

export default function CrudPage({ config, embedded = false }) {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState(null); // null | {} (baru) | row
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from(config.table)
      .select('*')
      .order(config.order.column, { ascending: config.order.ascending })
      .order('id', { ascending: false })
      .limit(1000);
    if (error) toast(errorMessage(error), 'error');
    setRows(data || []);
    setLoading(false);
  }, [config, toast]);

  useEffect(() => {
    load();
  }, [load]);

  // Pintasan "Berita baharu" dari Dashboard
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (!embedded && location.state?.create) {
      setEditing(config.defaults());
      navigate(location.pathname, { replace: true, state: null });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => `${config.listTitle(r)} ${config.listMeta(r)}`.toLowerCase().includes(q));
  }, [rows, query, config]);
  const pageRows = filtered.slice(page * PAGE, page * PAGE + PAGE);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));

  const doDelete = async () => {
    setBusy(true);
    const { error } = await supabase.from(config.table).delete().eq('id', toDelete.id);
    if (error) toast(errorMessage(error), 'error');
    else {
      await removeImage(toDelete.image_path);
      toast(`${cap(config.singular)} dipadam.`);
      setRows((r) => r.filter((x) => x.id !== toDelete.id));
    }
    setBusy(false);
    setToDelete(null);
  };

  if (editing) {
    return (
      <EditForm
        config={config}
        row={editing}
        onCancel={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          load();
        }}
      />
    );
  }

  const status = (r) => (config.statusField === 'published' ? r.published : r[config.statusField]);

  return (
    <div>
      {!embedded ? (
        <PageHeader
          title={config.title}
          sub={`${rows.length} rekod`}
          action={
            <div className="flex gap-2">
              {config.bulkUpload && <BulkUpload config={config} onDone={load} />}
              <button className="btn-primary" onClick={() => setEditing(config.defaults())}>
                <Plus size={18} /> Tambah {config.singular}
              </button>
            </div>
          }
        />
      ) : (
        <div className="flex justify-end mb-4">
          <button className="btn-primary" onClick={() => setEditing(config.defaults())}>
            <Plus size={18} /> Tambah {config.singular}
          </button>
        </div>
      )}

      {rows.length > 5 && (
        <div className="relative mb-4">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            className="input pl-10"
            placeholder={`Cari ${config.singular}…`}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        </div>
      )}

      {loading ? (
        <div className="py-16 flex justify-center text-muted"><Loader2 className="animate-spin" /></div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-white py-16 text-center">
          <p className="font-semibold">Belum ada {config.singular}</p>
          <p className="text-sm text-muted mt-1">Tekan butang di bawah untuk tambah yang pertama.</p>
          <button className="btn-primary mt-5" onClick={() => setEditing(config.defaults())}>
            <Plus size={18} /> Tambah {config.singular}
          </button>
        </div>
      ) : config.grid ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {pageRows.map((r) => (
            <div key={r.id} className="bg-white rounded-xl border border-line overflow-hidden">
              <div className="aspect-[4/3] bg-surface">
                {r.image_url ? <img src={r.image_url} alt="" loading="lazy" className="w-full h-full object-cover" /> : null}
              </div>
              <div className="p-3">
                <p className="text-sm font-medium truncate">{config.listTitle(r)}</p>
                <div className="mt-1 flex items-center justify-between">
                  <StatusBadge status={status(r)} />
                  <div className="flex">
                    <button className="p-2 rounded hover:bg-surface" aria-label="Edit" onClick={() => setEditing(r)}><Pencil size={16} /></button>
                    <button className="p-2 rounded hover:bg-red-50 text-danger" aria-label="Padam" onClick={() => setToDelete(r)}><Trash2 size={16} /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <ul className="bg-white rounded-xl border border-line divide-y divide-line">
          {pageRows.map((r) => (
            <li key={r.id} className="flex items-center gap-3 p-3 sm:p-4">
              {config.image && (
                <div className="w-14 h-14 rounded-lg bg-surface overflow-hidden shrink-0 flex items-center justify-center">
                  {r.image_url ? <img src={r.image_url} alt="" loading="lazy" className="w-full h-full object-cover" /> : <ImageIcon size={18} className="text-gray-300" />}
                </div>
              )}
              <button className="flex-1 min-w-0 text-left" onClick={() => setEditing(r)}>
                <p className="font-medium truncate">{config.listTitle(r)}</p>
                <p className="text-xs text-muted truncate mt-0.5">{config.listMeta(r)}</p>
              </button>
              <StatusBadge status={status(r)} />
              <div className="flex shrink-0">
                {config.viewUrl?.(r) && (
                  <a href={config.viewUrl(r)} target="_blank" rel="noreferrer" className="hidden sm:inline-flex p-2 rounded hover:bg-surface" aria-label="Lihat di laman">
                    <ExternalLink size={16} />
                  </a>
                )}
                <button className="p-2 rounded hover:bg-surface" aria-label="Edit" onClick={() => setEditing(r)}><Pencil size={16} /></button>
                <button className="p-2 rounded hover:bg-red-50 text-danger" aria-label="Padam" onClick={() => setToDelete(r)}><Trash2 size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <button className="btn-ghost" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>Sebelum</button>
          <span className="text-muted">Halaman {page + 1} / {pages}</span>
          <button className="btn-ghost" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)}>Seterusnya</button>
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title={`Padam ${config.singular}?`}
        message={toDelete ? `"${config.listTitle(toDelete)}" akan dipadam terus dan tidak boleh dikembalikan.` : ''}
        busy={busy}
        onConfirm={doDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

function EditForm({ config, row, onCancel, onSaved }) {
  const toast = useToast();
  const isNew = !row.id;
  const [values, setValues] = useState(row);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const originalPath = useRef(row.image_path || null);
  const uploadedPaths = useRef([]);

  const set = (name, v) => setValues((s) => ({ ...s, [name]: v }));

  const cancel = async () => {
    // buang gambar yang dimuat naik tetapi tidak disimpan
    for (const p of uploadedPaths.current) await removeImage(p);
    onCancel();
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (config.image?.required && !values.image_url) return setError('Sila pilih gambar.');
    const v = config.validate?.(values);
    if (v) return setError(v);

    let payload = { ...values };
    READONLY.forEach((k) => delete payload[k]);
    if (config.beforeSave) payload = config.beforeSave(payload, isNew);

    setSaving(true);
    const q = isNew
      ? supabase.from(config.table).insert(payload)
      : supabase.from(config.table).update(payload).eq('id', row.id);
    const { error: err } = await q;
    setSaving(false);
    if (err) return setError(errorMessage(err));

    // padam gambar lama yang telah diganti
    if (originalPath.current && originalPath.current !== values.image_path) await removeImage(originalPath.current);
    for (const p of uploadedPaths.current) if (p !== values.image_path) await removeImage(p);

    toast(isNew ? `${cap(config.singular)} ditambah.` : 'Perubahan disimpan.');
    onSaved();
  };

  return (
    <form onSubmit={submit} className="max-w-3xl">
      <button type="button" onClick={cancel} className="inline-flex items-center gap-2 text-sm font-medium text-primary mb-4">
        <ArrowLeft size={16} /> Kembali ke senarai
      </button>
      <h1 className="text-2xl font-bold mb-6">{isNew ? `Tambah ${config.singular}` : `Edit ${config.singular}`}</h1>

      <div className="bg-white rounded-xl border border-line p-5 sm:p-6 grid sm:grid-cols-2 gap-5">
        {config.image && (
          <>
            <ImageField
              label={config.image.label || 'Gambar'}
              required={config.image.required}
              url={values.image_url}
              folder={config.folder}
              aspect={config.image.aspect}
              onUploaded={({ url, path }) => {
                uploadedPaths.current.push(path);
                setValues((s) => ({ ...s, image_url: url, image_path: path }));
              }}
              onClear={() => setValues((s) => ({ ...s, image_url: null, image_path: null }))}
            />
            {config.image.alt && values.image_url && (
              <Field
                field={{ name: 'image_alt', label: 'Penerangan gambar', max: 150, full: true, help: 'Untuk pembaca skrin. Contoh: "Murid Tahun 5 menerima hadiah".' }}
                value={values.image_alt}
                onChange={(v) => set('image_alt', v)}
              />
            )}
          </>
        )}
        {config.fields.map((f) => (
          <Field key={f.name} field={f} value={values[f.name]} onChange={(v) => set(f.name, v)} />
        ))}
      </div>

      {error && <p className="mt-4 text-sm text-danger" role="alert">{error}</p>}

      <div className="sticky bottom-16 lg:bottom-0 mt-6 -mx-4 px-4 py-3 bg-surface/95 backdrop-blur flex gap-2 justify-end border-t border-line lg:border-0">
        <button type="button" className="btn-ghost" onClick={cancel} disabled={saving}>Batal</button>
        <button type="submit" className="btn-primary" disabled={saving}>
          {saving && <Loader2 size={16} className="animate-spin" />} Simpan
        </button>
      </div>
    </form>
  );
}

function BulkUpload({ config, onDone }) {
  const toast = useToast();
  const ref = useRef(null);
  const [progress, setProgress] = useState(null);

  const onFiles = async (files) => {
    const list = Array.from(files || []);
    if (!list.length) return;
    let ok = 0;
    for (let i = 0; i < list.length; i++) {
      setProgress(`${i + 1}/${list.length}`);
      try {
        const { url, path } = await uploadImage(list[i], config.folder);
        const title = list[i].name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 150) || 'Gambar';
        const { error } = await supabase.from(config.table).insert({ ...config.defaults(), title, image_url: url, image_path: path });
        if (error) {
          await removeImage(path);
          throw error;
        }
        ok++;
      } catch (err) {
        toast(`${list[i].name}: ${errorMessage(err)}`, 'error');
      }
    }
    setProgress(null);
    if (ref.current) ref.current.value = '';
    if (ok) toast(`${ok} gambar dimuat naik. Edit tajuk dan kategori jika perlu.`);
    onDone();
  };

  return (
    <>
      <button className="btn-secondary" onClick={() => ref.current?.click()} disabled={!!progress}>
        {progress ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
        {progress ? `Memuat naik ${progress}` : 'Muat naik banyak'}
      </button>
      <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
    </>
  );
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
