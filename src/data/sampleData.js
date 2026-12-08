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
  established: 1985,
  operatingHours: 'Isnin – Jumaat: 7:30 pagi – 1:30 petang',
  ppd: 'Pejabat Pendidikan Daerah Kulai',
  facebook: 'https://www.facebook.com/sktamanmuhibbah',
  logo_url: '',
  hero_image_url: '',
  hero_video_url: '',
  map_embed_url: '',
  intro:
    'Sekolah kebangsaan di Kulai, Johor yang komited melahirkan murid cemerlang, berakhlak mulia dan berdaya saing.',
};

export const fallbackVisiMisi = {
  vision: 'Melahirkan murid yang cemerlang, berakhlak mulia dan berdaya saing tinggi.',
  mission: [
    'Menyediakan persekitaran pembelajaran yang kondusif dan mesra',
    'Melaksanakan pengajaran dan pembelajaran yang berkualiti',
    'Memupuk nilai murni dan sahsiah terpuji dalam kalangan murid',
    'Menggalakkan penglibatan ibu bapa dan komuniti dalam pendidikan',
    'Mengembangkan bakat dan potensi murid melalui aktiviti kokurikulum',
  ],
  objectives: [
    'Meningkatkan pencapaian akademik murid',
    'Membangunkan kemahiran abad ke-21',
    'Memperkasa budaya membaca',
    'Menyuburkan kemenjadian murid melalui kokurikulum',
  ],
};

export const fallbackStatistik = { murid: 0, guru: 0, kelas: 0, tahun: new Date().getFullYear() };
