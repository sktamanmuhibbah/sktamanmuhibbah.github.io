// ============================================================
// DATA FALLBACK
// Dipaparkan HANYA jika Supabase tidak dapat dihubungi.
// Kandungan sebenar diurus melalui panel admin (/#/admin).
// Berita, aktiviti, galeri, takwim dan pentadbir sengaja tiada di sini
// supaya laman tidak memaparkan maklumat palsu.
// ============================================================

export const fallbackProfile = {
  name: 'SK Taman Muhibbah',
  code: 'JBA8028',
  address: 'Jalan Jambu Air Saleng, Taman Muhibbah, 81400 Senai, Johor',
  phone: '07-6572851',
  fax: '',
  email: 'sekolah-3772-cm2@moe-dl.edu.my',
  slogan: 'Berusaha, Berjaya, Berbakti',
  established: 2002,
  operatingHours: 'Isnin – Jumaat: 7:30 pagi – 1:30 petang',
  ppd: 'Pejabat Pendidikan Daerah Kulai',
  facebook: 'https://www.facebook.com/sktamanmuhibbah',
  tiktok: 'https://www.tiktok.com/@tvpsssktm',
  logo_url: '',
  hero_image_url: '',
  hero_video_url: '',
  map_embed_url: '',
  intro:
    'Sekolah kebangsaan di Kulai, Johor yang komited melahirkan murid cemerlang, berakhlak mulia dan berdaya saing.',
};

// Visi, misi, budaya dan objektif rasmi sekolah (2026).
// Objektif ditulis "Tajuk: penerangan"; bahagian selepas ": " dipaparkan sebagai teks kecil.
export const fallbackVisiMisi = {
  vision: 'Beriltizam menjadi pemangkin pendidikan berkualiti, insan terdidik, negara sejahtera',
  mission: ['Melestarikan sistem pendidikan berkualiti untuk membangunkan potensi individu bagi memenuhi aspirasi negara.'],
  culture: ['Beretika', 'Berdisiplin', 'Berinovatif', 'Berdaya saing'],
  objectives: [
    'Menjadi kebanggaan komuniti: Mencapai kejayaan yang membanggakan komuniti tempatan dan Kulai.',
    'Memperkukuh asas pendidikan: Memberi pendidikan asas yang kukuh dan memupuk semangat belajar cemerlang.',
    'Meningkatkan prestasi holistik: Menaikkan prestasi kurikulum dan kokurikulum dengan peluang sama rata.',
    'Mewujudkan persekitaran positif: Membina suasana sekolah yang ceria, bersih dan harmoni.',
    'Memupuk nilai murni: Menerapkan nilai kebahagiaan, kasih sayang dan saling menghormati.',
    'Mengurangkan masalah disiplin: Menurunkan kes-kes salah laku dalam kalangan murid secara berkesan.',
  ],
};

// Teks contoh yang dimasukkan oleh setup.sql semasa laman mula dibina. Jika rekod
// dalam Supabase masih teks contoh ini, guna teks rasmi di atas. Sebaik sahaja
// disimpan semula melalui panel admin, rekod Supabase digunakan.
const VISI_CONTOH = 'Melahirkan murid yang cemerlang, berakhlak mulia dan berdaya saing tinggi.';
export const mergeVisiMisi = (saved) =>
  !saved || saved.vision?.trim() === VISI_CONTOH ? fallbackVisiMisi : { ...fallbackVisiMisi, ...saved };

export const fallbackStatistik = { murid: 0, guru: 0, kelas: 0, tahun: new Date().getFullYear() };
