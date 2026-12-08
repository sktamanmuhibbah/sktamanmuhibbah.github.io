import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { supabase } from '../supabase';
import { useAuth } from './auth';
import { AuthShell } from './Login';

export default function SetPassword() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!loading && !session) return <Navigate to="/admin/login" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (pw.length < 8) return setError('Kata laluan mesti sekurang-kurangnya 8 aksara.');
    if (pw !== pw2) return setError('Kata laluan tidak sepadan.');
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (err) return setError(err.message);
    navigate('/admin', { replace: true });
  };

  return (
    <AuthShell title="Tetapkan kata laluan" sub={session?.user?.email}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="pw" className="label">Kata laluan baharu</label>
          <input id="pw" type="password" autoComplete="new-password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} required />
          <p className="mt-1 text-xs text-muted">Sekurang-kurangnya 8 aksara.</p>
        </div>
        <div>
          <label htmlFor="pw2" className="label">Ulang kata laluan</label>
          <input id="pw2" type="password" autoComplete="new-password" className="input" value={pw2} onChange={(e) => setPw2(e.target.value)} required />
        </div>
        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy && <Loader2 size={16} className="animate-spin" />} Simpan dan masuk
        </button>
      </form>
    </AuthShell>
  );
}
