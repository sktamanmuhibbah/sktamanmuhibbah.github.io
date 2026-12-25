import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { supabase } from '../supabase';

const AuthContext = createContext(null);

const NO_PROFILE = { uid: null, profile: null, error: false };

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  // uid menandakan profil ini milik siapa, supaya "belum dimuat" tidak disangka "tiada akses"
  const [result, setResult] = useState(NO_PROFILE);
  const [ready, setReady] = useState(false);
  const latestUid = useRef(null);

  const loadProfile = useCallback(async (sess) => {
    const uid = sess?.user.id ?? null;
    latestUid.current = uid;
    if (!uid) {
      setResult(NO_PROFILE);
      return;
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, is_active')
      .eq('id', uid)
      .maybeSingle();
    if (latestUid.current !== uid) return;
    setResult((prev) => {
      if (!error) return { uid, profile: data || null, error: false };
      // Internet terputus seketika: kekalkan profil yang sudah dimuat
      return prev.uid === uid && prev.profile ? prev : { uid, profile: null, error: true };
    });
  }, []);

  useEffect(() => {
    if (!supabase) {
      setReady(true);
      return;
    }
    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      await loadProfile(data.session);
      if (active) setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      // jangan await di dalam callback (elak deadlock supabase-js)
      setTimeout(() => loadProfile(sess), 0);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signOut = async () => {
    // onAuthStateChange mengosongkan sesi dan profil
    const { error } = await supabase.auth.signOut();
    if (error) window.alert('Gagal log keluar. Semak sambungan internet dan cuba lagi.');
  };

  const current = !!session && result.uid === session.user.id;
  const profile = current ? result.profile : null;

  const value = {
    session,
    profile,
    loading: !ready || (!!session && !current),
    profileError: current && result.error,
    isSuper: profile?.role === 'super_admin' && profile?.is_active,
    isStaff: !!profile?.is_active,
    signOut,
    reloadProfile: () => {
      setResult(NO_PROFILE);
      return loadProfile(session);
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
