// Alamat layanan yang dipakai aplikasi.
// Bisa diganti tanpa mengubah kode lewat file .env:
//   EXPO_PUBLIC_API_BASE_URL=https://aiko.stei.site/api
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || 'https://aiko.stei.site/api';

// Batas waktu tiap request (milidetik).
export const REQUEST_TIMEOUT_MS = 15000;

// Layanan integrasi aiko-int (berjalan di VM, terpisah dari STB).
// App hanya memanggil aiko-int. aiko-int yang memanggil CekJajan dan JejakTumbuh,
// jadi tidak ada API key kelompok lain yang tersimpan di dalam app.
export const INT_BASE_URL =
  process.env.EXPO_PUBLIC_INT_URL || 'https://aiko-int.stei.fun/api';

// Batas waktu panggilan ke aiko-int (milidetik).
export const INT_TIMEOUT_MS = 8000;

// Daftar layanan mitra yang datanya dipakai lewat aiko-int (untuk tab Akun).
export const PARTNERS = [
  { name: 'CekJajan', usage: 'Kartu pangan di layar hasil kuis' },
  { name: 'JejakTumbuh', usage: 'Bacaan pendamping di tab Progres' },
];
