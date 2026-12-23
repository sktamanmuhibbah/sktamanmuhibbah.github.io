import { lazy } from 'react';

const KEY = 'sktm_muat_semula';
const JEDA_MS = 30000;

/*
  Setiap kali laman diterbitkan semula, nama fail JS bertukar dan fail lama hilang.
  Pelawat yang masih membuka versi lama akan gagal memuatkan page baharu, jadi muat
  semula laman sekali untuk mendapatkan versi terkini. Jika masih gagal, serah
  kepada ErrorBoundary supaya tidak berulang tanpa henti.
*/
export function lazyPage(load) {
  return lazy(() =>
    load().catch((err) => {
      let last = Date.now();
      try {
        last = Number(sessionStorage.getItem(KEY)) || 0;
        sessionStorage.setItem(KEY, String(Date.now()));
      } catch {
        /* storan disekat: jangan muat semula */
      }
      if (Date.now() - last < JEDA_MS) throw err;
      window.location.reload();
      return new Promise(() => {});
    })
  );
}
