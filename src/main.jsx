import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { supabase } from './supabase';
// Fon disimpan dalam laman sendiri, bukan Google Fonts: laman tetap terbuka jika Google disekat atau lambat
import '@fontsource-variable/inter/index.css';
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/fraunces/opsz-italic.css';
import '@fontsource-variable/plus-jakarta-sans/index.css';
import './index.css';

// Link jemputan / reset kata laluan dari e-mel Supabase datang dengan token dalam
// hash (#access_token=...). Biar Supabase proses token dulu, kemudian hantar
// pengguna ke skrin tetapkan kata laluan.
async function handleAuthRedirect() {
  const hash = window.location.hash;
  if (!hash.includes('access_token=') && !hash.includes('error_description=')) return;

  const params = new URLSearchParams(hash.slice(1));
  const base = window.location.pathname + window.location.search;

  if (params.get('error_description')) {
    sessionStorage.setItem('sktm_auth_error', params.get('error_description'));
    window.history.replaceState(null, '', `${base}#/admin/login`);
    return;
  }
  if (supabase) await supabase.auth.getSession();
  const type = params.get('type');
  const target = type === 'recovery' || type === 'invite' || type === 'signup' ? '/admin/kata-laluan' : '/admin';
  window.history.replaceState(null, '', `${base}#${target}`);
}

handleAuthRedirect().finally(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
