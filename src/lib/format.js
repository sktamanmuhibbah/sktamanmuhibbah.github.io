const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
export const BULAN_PENUH = [
  'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
  'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember',
];

function parse(d) {
  if (!d) return null;
  // 'YYYY-MM-DD' dianggap tarikh tempatan, bukan UTC
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  const date = new Date(d);
  return isNaN(date) ? null : date;
}

export function formatDate(d) {
  const date = parse(d);
  if (!date) return '';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${date.getFullYear()}`;
}

export function formatDateLong(d) {
  const date = parse(d);
  if (!date) return '';
  return `${date.getDate()} ${BULAN_PENUH[date.getMonth()]} ${date.getFullYear()}`;
}

export function dayMonth(d) {
  const date = parse(d);
  if (!date) return { day: '', month: '' };
  return { day: date.getDate(), month: BULAN[date.getMonth()] };
}

export function parseDate(d) {
  return parse(d);
}

export function slugify(text) {
  return (text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (window.__lenis) {
    window.__lenis.scrollTo(el, { offset: -72, duration: 1.2 });
    return;
  }
  const top = el.getBoundingClientRect().top + window.pageYOffset - 72;
  window.scrollTo({ top, behavior: 'smooth' });
}

// Hanya benarkan URL embed Google Maps
export function safeMapUrl(url) {
  if (!url) return '';
  try {
    const u = new URL(url);
    if (u.protocol === 'https:' && /(^|\.)google\.[a-z.]+$/.test(u.hostname) && u.pathname.startsWith('/maps/embed')) {
      return u.toString();
    }
  } catch {
    /* abaikan */
  }
  return '';
}

export function safeHttpUrl(url) {
  if (!url) return '';
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : '';
  } catch {
    return '';
  }
}

// Nama akaun daripada pautan TikTok; kosong jika bukan pautan profil tiktok.com
export function tiktokHandle(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' || !/(^|\.)tiktok\.com$/.test(u.hostname)) return '';
    return /^\/@([\w.]{2,24})\/?$/.exec(u.pathname)?.[1] || '';
  } catch {
    return '';
  }
}
