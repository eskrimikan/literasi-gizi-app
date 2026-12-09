import { getItem, setItem } from './storage';

// Hadiah lencana: setiap lencana yang didapat membuka satu avatar profil baru
// dan satu latar baru untuk ruang Jeru. Ada 8 lencana, jadi ada 9 avatar dan
// 9 latar (nomor 0 adalah bawaan, sudah terbuka sejak awal).
// Urutan membuka mengikuti jumlah lencana yang sudah didapat, bukan lencana tertentu,
// jadi anak bebas mengejar lencana mana pun lebih dulu.

export const AVATARS = [
  { id: 'jeruk', name: 'Jeruk Kecil' },
  { id: 'apel', name: 'Apel Merah' },
  { id: 'tetes', name: 'Tetes Air' },
  { id: 'brokoli', name: 'Brokoli' },
  { id: 'wortel', name: 'Wortel' },
  { id: 'stroberi', name: 'Stroberi' },
  { id: 'semangka', name: 'Semangka' },
  { id: 'telur', name: 'Telur' },
  { id: 'bintang', name: 'Bintang Juara' },
];

export const BACKGROUNDS = [
  { id: 'polos', name: 'Polos' },
  { id: 'titik', name: 'Titik-titik' },
  { id: 'plus', name: 'Pola Plus' },
  { id: 'makanan', name: 'Pola Makanan' },
  { id: 'langit', name: 'Langit Cerah' },
  { id: 'pelangi', name: 'Pelangi' },
  { id: 'taman', name: 'Taman' },
  { id: 'pantai', name: 'Pantai' },
  { id: 'rumah', name: 'Rumah Jeru' },
];

// Item ke-i terbuka kalau anak sudah punya minimal i lencana.
export const isUnlocked = (index, earnedCount) => index <= earnedCount;

// Hadiah yang baru terbuka saat jumlah lencana naik dari before ke after.
export function newRewards(before, after) {
  const out = [];
  for (let i = Math.max(1, before + 1); i <= Math.min(after, AVATARS.length - 1); i += 1) {
    out.push({ index: i, avatar: AVATARS[i], background: BACKGROUNDS[i] });
  }
  return out;
}

export const countEarned = (badges) => (Array.isArray(badges) ? badges.filter((b) => Boolean(b.earned)).length : 0);

// Pilihan yang tidak lagi sah (misalnya data lama) kembali ke bawaan.
export function validChoice(index, earnedCount) {
  return Number.isInteger(index) && index >= 0 && isUnlocked(index, earnedCount) ? index : 0;
}

const keyOf = (playerId) => `literasigizi.cosmetic.${playerId || 'tamu'}`;
export const DEFAULT_COSMETIC = { avatar: 0, background: 0 };

export async function loadCosmetic(playerId) {
  try {
    const raw = await getItem(keyOf(playerId));
    return raw ? { ...DEFAULT_COSMETIC, ...JSON.parse(raw) } : { ...DEFAULT_COSMETIC };
  } catch {
    return { ...DEFAULT_COSMETIC };
  }
}

export async function saveCosmetic(playerId, value) {
  try {
    await setItem(keyOf(playerId), JSON.stringify(value));
  } catch {
    // gagal simpan tidak boleh membuat app crash
  }
}
