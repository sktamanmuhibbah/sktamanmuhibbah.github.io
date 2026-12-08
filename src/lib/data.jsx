import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { fallbackProfile, fallbackStatistik, fallbackVisiMisi } from '../data/sampleData';

const TIMEOUT_MS = 6000;

function withTimeout(promise) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS)),
  ]);
}

// ---------- Kandungan "satu rekod" (profil, visi_misi, statistik) ----------
const SiteContext = createContext(null);

export function SiteDataProvider({ children }) {
  const [state, setState] = useState({
    profil: fallbackProfile,
    visi_misi: fallbackVisiMisi,
    statistik: fallbackStatistik,
    loading: true,
  });

  useEffect(() => {
    let active = true;
    (async () => {
      if (!supabase) {
        setState((s) => ({ ...s, loading: false }));
        return;
      }
      try {
        const { data, error } = await withTimeout(
          supabase
            .from('site_content')
            .select('slug, content')
            .in('slug', ['profil', 'visi_misi', 'statistik'])
            .eq('published', true)
        );
        if (error) throw error;
        const next = {};
        (data || []).forEach((row) => {
          next[row.slug] = row.content;
        });
        if (active)
          setState({
            profil: { ...fallbackProfile, ...(next.profil || {}) },
            visi_misi: { ...fallbackVisiMisi, ...(next.visi_misi || {}) },
            statistik: { ...fallbackStatistik, ...(next.statistik || {}) },
            loading: false,
          });
      } catch (err) {
        console.warn('[SKTM] Guna data fallback:', err.message);
        if (active) setState((s) => ({ ...s, loading: false }));
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return <SiteContext.Provider value={state}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext);

// ---------- Senarai (berita, aktiviti, galeri, takwim, pentadbir) ----------
export function usePublishedList(table, { order = 'created_at', ascending = false, limit = 50, statusField = 'status', extra } = {}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!supabase) {
        setLoading(false);
        return;
      }
      try {
        let q = supabase.from(table).select('*');
        q = statusField === 'published' ? q.eq('published', true) : q.eq(statusField, 'published');
        if (extra) q = extra(q);
        q = q.order(order, { ascending }).limit(limit);
        const { data, error } = await withTimeout(q);
        if (error) throw error;
        if (active) setRows(data || []);
      } catch (err) {
        console.warn(`[SKTM] ${table} tidak dapat dimuatkan:`, err.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [table, order, ascending, limit, statusField]);

  return { rows, loading };
}
