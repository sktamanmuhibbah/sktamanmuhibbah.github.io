import { useEffect, useState } from 'react';
import { Loader2, Mail, Trash2, Phone } from 'lucide-react';
import { supabase } from '../supabase';
import { ConfirmDialog, PageHeader, useToast } from './ui';
import { errorMessage } from './upload';
import { formatDate } from '../lib/format';

export default function Messages() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [open, setOpen] = useState(null);
  const [del, setDel] = useState(null);

  const load = async () => {
    const { data, error } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(500);
    if (error) toast(errorMessage(error), 'error');
    setRows(data || []);
  };
  useEffect(() => {
    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openMsg = async (m) => {
    setOpen(open === m.id ? null : m.id);
    if (!m.is_read) {
      await supabase.from('contact_messages').update({ is_read: true }).eq('id', m.id);
      setRows((r) => r.map((x) => (x.id === m.id ? { ...x, is_read: true } : x)));
    }
  };

  const doDelete = async () => {
    const { error } = await supabase.from('contact_messages').delete().eq('id', del.id);
    if (error) toast(errorMessage(error), 'error');
    else {
      setRows((r) => r.filter((x) => x.id !== del.id));
      toast('Mesej dipadam.');
    }
    setDel(null);
  };

  if (!rows) return <Loader2 className="animate-spin text-muted" />;
  const unread = rows.filter((r) => !r.is_read).length;

  return (
    <div>
      <PageHeader title="Peti Mesej" sub={`${rows.length} mesej · ${unread} belum dibaca. Padam mesej lebih 12 bulan (PDPA).`} />
      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-white py-16 text-center text-muted">Tiada mesej.</div>
      ) : (
        <ul className="bg-white rounded-xl border border-line divide-y divide-line">
          {rows.map((m) => (
            <li key={m.id} className="p-4">
              <button className="w-full text-left flex items-start gap-3" onClick={() => openMsg(m)}>
                <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${m.is_read ? 'bg-transparent' : 'bg-primary'}`} />
                <span className="flex-1 min-w-0">
                  <span className={`block truncate ${m.is_read ? '' : 'font-semibold'}`}>{m.subject}</span>
                  <span className="block text-xs text-muted truncate">{m.name} · {formatDate(m.created_at)}</span>
                </span>
              </button>
              {open === m.id && (
                <div className="mt-3 ml-5 rounded-lg bg-surface p-4 text-sm">
                  <p className="whitespace-pre-wrap">{m.message}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a className="btn-secondary" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + m.subject)}`}>
                      <Mail size={16} /> Balas e-mel
                    </a>
                    {m.phone && (
                      <a className="btn-secondary" href={`tel:${m.phone}`}>
                        <Phone size={16} /> {m.phone}
                      </a>
                    )}
                    <button className="btn-ghost text-danger" onClick={() => setDel(m)}>
                      <Trash2 size={16} /> Padam
                    </button>
                  </div>
                  <p className="mt-3 text-xs text-muted">{m.email}</p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog open={!!del} title="Padam mesej?" message="Mesej ini akan dipadam terus." onConfirm={doDelete} onCancel={() => setDel(null)} />
    </div>
  );
}
