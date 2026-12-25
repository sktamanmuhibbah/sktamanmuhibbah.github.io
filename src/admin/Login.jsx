import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Loader2, ArrowLeft } from 'lucide-react';
import { supabase } from '../supabase';
import { useAuth } from './auth';
import Logo from '../components/Logo';

export function AuthShell({ title, sub, children }) {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-6">
          <Logo size={56} name="SK Taman Muhibbah" />
          <h1 className="mt-4 text-xl font-bold">{title}</h1>
          {sub && <p className="text-sm text-muted mt-1">{sub}</p>}
        </div>
        <div className="bg-white rounded-xl border border-line p-6 shadow-sm">{children}</div>
        <Link to="/" className="mt-6 flex items-center justify-center gap-2 text-sm text-muted hover:text-primary">
          <ArrowLeft size={14} /> Kembali ke laman utama
        </Link>
      </div>
    </div>
  );
}

export default function Login() {
  const { session, profile, loading, profileError, reloadProfile, signOut } = useAuth();
  const [mode, setMode] = useState('login'); // login | forgot | sent
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const e = sessionStorage.getItem('sktm_auth_error');
    if (e) {
      // Teks asal datang dari alamat URL dan boleh dikarang sesiapa, jadi jangan paparkan
      setError(
        /expired|invalid/i.test(e)
          ? 'Pautan dalam e-mel sudah tamat tempoh. Minta pautan baharu.'
          : 'Pautan tidak dapat digunakan. Log masuk seperti biasa atau minta pautan baharu.'
      );
      sessionStorage.removeItem('sktm_auth_error');
    }
  }, []);

  if (!loading && session && profile?.is_active) return <Navigate to="/admin" replace />;

  const login = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (err) setError(/invalid/i.test(err.message) ? 'E-mel atau kata laluan tidak tepat.' : err.message);
  };

  const forgot = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const redirectTo = window.location.origin + import.meta.env.BASE_URL;
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    setBusy(false);
    if (err) setError(/rate/i.test(err.message) ? 'Terlalu banyak cubaan. Tunggu sebentar dan cuba lagi.' : err.message);
    else setMode('sent');
  };

  if (mode === 'sent') {
    return (
      <AuthShell title="Semak e-mel anda">
        <p className="text-sm text-muted">
          Jika <strong className="text-ink">{email}</strong> berdaftar, pautan untuk set kata laluan baharu telah dihantar. Semak juga folder Spam.
        </p>
        <button className="btn-secondary w-full mt-5" onClick={() => setMode('login')}>Kembali ke log masuk</button>
      </AuthShell>
    );
  }

  const noAccess = !loading && session && !profileError && (!profile || !profile.is_active);

  return (
    <AuthShell title={mode === 'login' ? 'Log masuk staf' : 'Lupa kata laluan'} sub="Panel pengurusan portal SK Taman Muhibbah">
      {!supabase && <p className="text-sm text-danger mb-4">Supabase belum dikonfigurasi (VITE_SUPABASE_URL / KEY).</p>}
      {profileError && (
        <div className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-warning" role="alert">
          Akaun gagal disemak. Semak sambungan internet.
          <button type="button" className="block mt-2 underline" onClick={reloadProfile}>Cuba lagi</button>
        </div>
      )}
      {noAccess && (
        <div className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-warning">
          Akaun ini tiada akses atau telah dinyahaktifkan. Hubungi Guru Digital sekolah.
          <button className="block mt-2 underline" onClick={signOut}>Log keluar</button>
        </div>
      )}
      <form onSubmit={mode === 'login' ? login : forgot} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">E-mel</label>
          <input id="email" type="email" autoComplete="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {mode === 'login' && (
          <div>
            <label htmlFor="password" className="label">Kata laluan</label>
            <input id="password" type="password" autoComplete="current-password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
        )}
        {error && <p className="text-sm text-danger" role="alert">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={busy || loading || !supabase}>
          {(busy || (loading && supabase)) && <Loader2 size={16} className="animate-spin" />}
          {mode === 'login' ? 'Log masuk' : 'Hantar pautan reset'}
        </button>
      </form>
      <button
        className="mt-4 w-full text-center text-sm text-primary hover:underline"
        onClick={() => {
          setMode(mode === 'login' ? 'forgot' : 'login');
          setError('');
        }}
      >
        {mode === 'login' ? 'Lupa kata laluan?' : 'Kembali ke log masuk'}
      </button>
    </AuthShell>
  );
}
