import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Jika .env / GitHub Secrets belum diisi, laman awam guna data fallback.
export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: { flowType: 'implicit', detectSessionInUrl: true, persistSession: true },
      })
    : null;

export const MEDIA_BUCKET = 'media';
