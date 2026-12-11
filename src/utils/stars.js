// Jumlah bintang dari skor kuis. Dipakai di layar hasil dan di peta belajar,
// supaya aturannya selalu sama: 90 ke atas 3 bintang, 75 ke atas 2 bintang,
// lulus (70 ke atas) 1 bintang, belum lulus 0 bintang.
export const starsFor = (score) => (score >= 90 ? 3 : score >= 75 ? 2 : score >= 70 ? 1 : 0);
