import imageCompression from 'browser-image-compression';
import { supabase, MEDIA_BUCKET } from '../supabase';

// Kecilkan gambar (max 1600px, ~350KB, WebP) kemudian muat naik ke Supabase Storage
export async function uploadImage(file, folder, onProgress) {
  if (!file.type.startsWith('image/')) throw new Error('Fail bukan gambar.');
  const compressed = await imageCompression(file, {
    maxSizeMB: 0.35,
    maxWidthOrHeight: 1600,
    fileType: 'image/webp',
    initialQuality: 0.82,
    useWebWorker: false, // worker pustaka ini memuatkan skrip dari CDN luar ke dalam panel admin
    onProgress: (p) => onProgress?.(Math.round(p * 0.8)),
  });
  const year = new Date().getFullYear();
  const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const path = `${folder}/${year}/${id}.webp`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, compressed, {
    contentType: 'image/webp',
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw error;
  onProgress?.(100);
  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

export async function removeImage(path) {
  if (!path) return;
  await supabase.storage.from(MEDIA_BUCKET).remove([path]);
}

export function errorMessage(err) {
  if (!err) return '';
  const msg = err.message || String(err);
  if (err.code === '42501' || /row-level security|permission denied/i.test(msg)) return 'Anda tiada kebenaran untuk tindakan ini.';
  if (err.code === '23505') return 'Rekod yang sama sudah wujud.';
  if (err.code === '23514') return 'Ada maklumat yang tidak memenuhi syarat (contoh: terlalu pendek atau panjang).';
  if (/Failed to fetch|NetworkError|timeout/i.test(msg)) return 'Gagal sambung ke pelayan. Semak sambungan internet.';
  if (/Payload too large|exceeded the maximum/i.test(msg)) return 'Fail terlalu besar.';
  return msg;
}
