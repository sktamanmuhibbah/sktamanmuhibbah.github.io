import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, X, Upload, Loader2, ImageIcon } from 'lucide-react';
import { uploadImage, errorMessage } from './upload';

// ---------- Toast ----------
const ToastCtx = createContext(() => {});
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((message, type = 'success') => {
    const id = Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed z-[60] top-4 inset-x-4 sm:inset-x-auto sm:right-4 flex flex-col gap-2 sm:w-96" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-start gap-3 rounded-lg px-4 py-3 shadow-lg text-sm text-white ${
              t.type === 'error' ? 'bg-danger' : 'bg-ink'
            }`}
          >
            {t.type === 'error' ? <AlertCircle size={18} className="shrink-0" /> : <CheckCircle2 size={18} className="shrink-0 text-green-400" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

// ---------- Dialog pengesahan ----------
export function ConfirmDialog({ open, title, message, confirmLabel = 'Padam', onConfirm, onCancel, busy }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-xl">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-2 text-sm text-muted">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn-ghost" onClick={onCancel} disabled={busy}>Batal</button>
          <button className="btn-danger" onClick={onConfirm} disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />} {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Medan borang ----------
export function Field({ field, value, onChange }) {
  const id = `f-${field.name}`;
  const common = { id, name: field.name, required: field.required, className: 'input' };
  let input;
  switch (field.type) {
    case 'textarea':
    case 'markdown':
      input = (
        <textarea
          {...common}
          rows={field.rows || (field.type === 'markdown' ? 10 : 3)}
          maxLength={field.max}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
      break;
    case 'select':
      input = (
        <select {...common} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
          {field.options.map((o) => (
            <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
          ))}
        </select>
      );
      break;
    case 'checkbox':
      return (
        <label className="flex items-center gap-3 py-2 cursor-pointer">
          <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="w-5 h-5 accent-primary" />
          <span className="text-sm font-medium">{field.label}</span>
          {field.help && <span className="text-xs text-muted">{field.help}</span>}
        </label>
      );
    case 'number':
      input = <input {...common} type="number" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />;
      break;
    case 'date':
      input = <input {...common} type="date" value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} />;
      break;
    default:
      input = (
        <input
          {...common}
          type={field.type || 'text'}
          minLength={field.min}
          maxLength={field.max}
          placeholder={field.placeholder}
          value={value ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
  return (
    <div className={field.full ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="label">
        {field.label} {!field.required && <span className="text-muted font-normal">(pilihan)</span>}
      </label>
      {input}
      {field.help && <p className="mt-1 text-xs text-muted">{field.help}</p>}
      {field.max && (field.type === 'textarea' || field.type === 'markdown') && (
        <p className="mt-1 text-xs text-muted text-right">{(value || '').length}/{field.max}</p>
      )}
    </div>
  );
}

// ---------- Muat naik gambar ----------
export function ImageField({ label = 'Gambar', url, folder, onUploaded, onClear, aspect = 'aspect-video', required }) {
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(null);
  const toast = useToast();

  const onFile = async (file) => {
    if (!file) return;
    try {
      setProgress(0);
      const res = await uploadImage(file, folder, setProgress);
      onUploaded(res);
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="sm:col-span-2">
      <p className="label">{label} {!required && <span className="text-muted font-normal">(pilihan)</span>}</p>
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <div className={`${aspect} w-full sm:w-64 rounded-lg overflow-hidden bg-surface border border-line flex items-center justify-center`}>
          {url ? <img src={url} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="text-gray-300" size={36} />}
        </div>
        <div className="flex flex-col gap-2">
          <button type="button" className="btn-secondary" onClick={() => inputRef.current?.click()} disabled={progress !== null}>
            {progress !== null ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            {progress !== null ? `Memuat naik ${progress}%` : url ? 'Tukar gambar' : 'Pilih gambar'}
          </button>
          {url && progress === null && (
            <button type="button" className="btn-ghost text-danger" onClick={onClear}>
              <X size={16} /> Buang gambar
            </button>
          )}
          <p className="text-xs text-muted max-w-xs">JPG/PNG dari telefon pun boleh. Gambar akan dikecilkan secara automatik.</p>
        </div>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      </div>
    </div>
  );
}

export function PageHeader({ title, sub, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {sub && <p className="text-sm text-muted mt-1">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export const StatusBadge = ({ status }) =>
  status === 'published' || status === true ? (
    <span className="badge bg-green-50 text-success">Terbit</span>
  ) : (
    <span className="badge bg-amber-50 text-warning">Draf</span>
  );
