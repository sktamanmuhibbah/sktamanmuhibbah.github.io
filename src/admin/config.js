import { formatDate, slugify } from '../lib/format';

const today = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const STATUS = {
  name: 'status',
  label: 'Status',
  type: 'select',
  required: true,
  options: [
    { value: 'draft', label: 'Draf (belum dipaparkan)' },
    { value: 'published', label: 'Terbit (dipaparkan di laman)' },
  ],
};

export const NEWS = {
  table: 'news',
  title: 'Berita & Pengumuman',
  singular: 'berita',
  folder: 'news',
  order: { column: 'date', ascending: false },
  statusField: 'status',
  image: { alt: true, aspect: 'aspect-video' },
  fields: [
    { name: 'title', label: 'Tajuk', required: true, min: 5, max: 150, full: true },
    {
      name: 'category',
      label: 'Kategori',
      type: 'select',
      required: true,
      options: ['Pengumuman', 'Akademik', 'Kokurikulum', 'Sukan', 'Pencapaian', 'Lain-lain'],
    },
    { name: 'date', label: 'Tarikh', type: 'date', required: true },
    { name: 'excerpt', label: 'Ringkasan', type: 'textarea', max: 300, full: true, help: 'Dipaparkan pada kad berita di laman utama.' },
    {
      name: 'body',
      label: 'Isi penuh',
      type: 'markdown',
      full: true,
      help: 'Tip: **teks tebal**, baris kosong untuk perenggan baharu, "- " untuk senarai.',
    },
    STATUS,
    { name: 'is_pinned', label: 'Jadikan pengumuman utama', type: 'checkbox', help: 'Dipaparkan di jalur kuning bawah banner.' },
  ],
  defaults: () => ({ category: 'Pengumuman', date: today(), status: 'draft', is_pinned: false }),
  listTitle: (r) => r.title,
  listMeta: (r) => `${r.category} · ${formatDate(r.date)}${r.is_pinned ? ' · Pengumuman utama' : ''}`,
  beforeSave: (v, isNew) => (isNew ? { ...v, slug: `${slugify(v.title) || 'berita'}-${Math.random().toString(36).slice(2, 6)}` } : v),
  viewUrl: (r) => (r.status === 'published' ? `#/berita/${r.slug}` : null),
};

export const ACTIVITIES = {
  table: 'activities',
  title: 'Aktiviti',
  singular: 'aktiviti',
  folder: 'activities',
  order: { column: 'date', ascending: false },
  statusField: 'status',
  image: { alt: true, aspect: 'aspect-video' },
  fields: [
    { name: 'title', label: 'Nama aktiviti', required: true, min: 3, max: 150, full: true },
    {
      name: 'category',
      label: 'Kategori',
      type: 'select',
      required: true,
      options: ['Akademik', 'Sukan', 'Kokurikulum', 'STEM', 'Bahasa', 'Kemasyarakatan', 'Perayaan', 'Lawatan', 'Lain-lain'],
    },
    { name: 'date', label: 'Tarikh', type: 'date', required: true },
    { name: 'description', label: 'Penerangan', type: 'textarea', max: 500, full: true },
    STATUS,
  ],
  defaults: () => ({ category: 'Kokurikulum', date: today(), status: 'published' }),
  listTitle: (r) => r.title,
  listMeta: (r) => `${r.category} · ${formatDate(r.date)}`,
};

export const GALLERY = {
  table: 'gallery',
  title: 'Galeri',
  singular: 'gambar',
  folder: 'gallery',
  order: { column: 'sort_order', ascending: true },
  statusField: 'status',
  image: { alt: true, aspect: 'aspect-[4/3]', required: true },
  bulkUpload: true,
  grid: true,
  fields: [
    { name: 'title', label: 'Tajuk gambar', required: true, max: 150, full: true },
    {
      name: 'category',
      label: 'Kategori',
      type: 'select',
      required: true,
      options: ['Acara', 'Akademik', 'Sukan', 'Kokurikulum', 'Perayaan', 'Lawatan', 'Kemudahan', 'Kemasyarakatan'],
    },
    { name: 'sort_order', label: 'Susunan', type: 'number', help: 'Nombor kecil dipaparkan dahulu.' },
    STATUS,
  ],
  defaults: () => ({ category: 'Acara', sort_order: 0, status: 'published' }),
  listTitle: (r) => r.title,
  listMeta: (r) => r.category,
};

export const CALENDAR = {
  table: 'calendar_events',
  title: 'Takwim',
  singular: 'acara',
  order: { column: 'start_date', ascending: true },
  statusField: 'status',
  fields: [
    { name: 'title', label: 'Nama acara', required: true, min: 3, max: 150, full: true },
    { name: 'start_date', label: 'Tarikh mula', type: 'date', required: true },
    { name: 'end_date', label: 'Tarikh tamat', type: 'date', help: 'Kosongkan jika satu hari sahaja.' },
    {
      name: 'category',
      label: 'Kategori',
      type: 'select',
      required: true,
      options: ['Akademik', 'Cuti', 'Kokurikulum', 'Peperiksaan', 'Program'],
    },
    STATUS,
    { name: 'description', label: 'Catatan', type: 'textarea', max: 300, full: true },
  ],
  defaults: () => ({ start_date: today(), category: 'Program', status: 'published' }),
  validate: (v) => (v.end_date && v.end_date < v.start_date ? 'Tarikh tamat tidak boleh sebelum tarikh mula.' : null),
  listTitle: (r) => r.title,
  listMeta: (r) =>
    `${r.category} · ${formatDate(r.start_date)}${r.end_date && r.end_date !== r.start_date ? ` – ${formatDate(r.end_date)}` : ''}`,
};

export const STAFF = {
  table: 'staff',
  title: 'Guru & Staf',
  singular: 'guru/staf',
  folder: 'staff',
  order: { column: 'sort_order', ascending: true },
  statusField: 'published',
  image: { alt: false, aspect: 'aspect-[3/4]', label: 'Gambar potret (menegak, separas bahu)' },
  fields: [
    { name: 'name', label: 'Nama penuh', required: true, max: 120, full: true },
    { name: 'position', label: 'Jawatan / subjek', required: true, max: 120, placeholder: 'contoh: Guru Besar, Guru Bahasa Melayu' },
    {
      name: 'category',
      label: 'Kumpulan',
      type: 'select',
      required: true,
      options: ['Pentadbir', 'Guru', 'Staf Sokongan'],
      help: 'Pentadbir dipaparkan lebih besar di bahagian atas.',
    },
    { name: 'sort_order', label: 'Susunan', type: 'number', help: '1 = paling awal dalam kumpulan.' },
    { name: 'published', label: 'Paparkan di laman', type: 'checkbox' },
  ],
  defaults: () => ({ sort_order: 1, published: true, category: 'Guru' }),
  listTitle: (r) => r.name,
  listMeta: (r) => `${r.category || 'Guru'} · ${r.position}`,
};
