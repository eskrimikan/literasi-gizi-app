import { getItem, setItem } from './storage';

// Logika mini-game "Beri makan Jeru". Semua fungsi di sini murni (tanpa UI),
// jadi mudah diuji dengan Jest.
//
// Aturan:
//   - Kuis hanya bisa dimulai kalau energi Jeru minimal 60.
//   - Setiap selesai satu kuis (lulus atau tidak), energi Jeru berkurang 40.
//   - Makanan bergizi (Nutri-Level A/B dari CekJajan) menambah energi.
//   - Makanan kurang bergizi (C/D): dua kali berturut-turut belum berefek,
//     yang ketiga membuat Jeru sakit.
//   - Jeru sembuh setelah diberi makanan bergizi dua kali.
//     Makanan kurang bergizi saat sakit mengulang hitungan penyembuhan.

export const MAX_ENERGY = 100;
export const QUIZ_COST = 40;
export const MIN_QUIZ_ENERGY = 60; // tiga makanan bergizi dari energi kosong
export const HEALTHY_GAIN = 20;
export const JUNK_GAIN = 10;
export const JUNK_LIMIT = 3; // makanan C/D ke-3 berturut-turut membuat sakit
export const CURE_NEEDED = 2; // makanan bergizi yang dibutuhkan untuk sembuh

export const INITIAL_STATE = { energy: 70, junkStreak: 0, sick: false, cure: 0, lastQuizKey: null };

const clamp = (n) => Math.max(0, Math.min(MAX_ENERGY, n));

export const isHealthy = (level) => level === 'A' || level === 'B';

// Energi berkurang setelah kuis. key mencegah pengurangan ganda untuk hasil kuis yang sama.
export function afterQuiz(state, key) {
  if (key && state.lastQuizKey === key) return state;
  return { ...state, energy: clamp(state.energy - QUIZ_COST), lastQuizKey: key || state.lastQuizKey };
}

// Energi tidak cukup untuk kuis berikutnya: anak harus memberi makan Jeru dulu.
export const needsFood = (state) => state.energy < MIN_QUIZ_ENERGY;

// Kuis ditahan kalau Jeru sakit atau energinya tidak cukup.
export const blocksQuiz = (state) => state.sick || needsFood(state);

// Jeru boleh diberi makan kalau belum kenyang, atau kalau sedang sakit (butuh obat).
export const canFeed = (state) => state.sick || state.energy < MAX_ENERGY;

// Memberi makan. Mengembalikan state baru dan nama kejadian untuk pesan di layar.
export function feed(state, level) {
  if (isHealthy(level)) {
    const energy = clamp(state.energy + HEALTHY_GAIN);
    if (state.sick) {
      const cure = state.cure + 1;
      if (cure >= CURE_NEEDED) {
        return { state: { ...state, energy, sick: false, cure: 0, junkStreak: 0 }, event: 'cured' };
      }
      return { state: { ...state, energy, cure, junkStreak: 0 }, event: 'healing' };
    }
    return { state: { ...state, energy, junkStreak: 0 }, event: 'healthy' };
  }

  if (state.sick) {
    return { state: { ...state, cure: 0 }, event: 'still-sick' };
  }
  const junkStreak = state.junkStreak + 1;
  const energy = clamp(state.energy + JUNK_GAIN);
  if (junkStreak >= JUNK_LIMIT) {
    return { state: { ...state, energy, junkStreak, sick: true, cure: 0 }, event: 'sick' };
  }
  return { state: { ...state, energy, junkStreak }, event: junkStreak === JUNK_LIMIT - 1 ? 'junk-warning' : 'junk' };
}

// Ekspresi Jeru sesuai keadaannya.
export function moodOf(state) {
  if (state.sick) return 'sick';
  if (state.energy < MIN_QUIZ_ENERGY) return 'hungry';
  return 'happy';
}

export function statusText(state) {
  if (state.sick) {
    const left = CURE_NEEDED - state.cure;
    return `Jeru sakit perut. Beri ${left} makanan bergizi lagi supaya sembuh.`;
  }
  if (state.energy < MIN_QUIZ_ENERGY) {
    return `Jeru lapar. Butuh energi ${MIN_QUIZ_ENERGY} supaya bisa ikut kuis, sekarang ${state.energy}.`;
  }
  if (state.energy < MAX_ENERGY) return 'Jeru masih bisa makan sedikit lagi.';
  return 'Jeru kenyang dan siap belajar lagi!';
}

export const EVENT_TEXT = {
  healthy: 'Nyam! Makanan bergizi bikin Jeru bertenaga.',
  healing: 'Jeru mulai membaik. Satu makanan bergizi lagi!',
  cured: 'Hore, Jeru sembuh! Makanan bergizi memang obat terbaik.',
  junk: 'Enak, tapi kurang bergizi. Jangan sering-sering ya.',
  'junk-warning': 'Sudah dua kali makanan kurang bergizi. Sekali lagi Jeru bisa sakit!',
  sick: 'Aduh, Jeru sakit perut karena kebanyakan makanan kurang bergizi.',
  'still-sick': 'Jeru masih sakit, jangan diberi makanan kurang bergizi dulu.',
};

// Pilih 4 makanan acak, minimal satu bergizi dan satu kurang bergizi bila tersedia.
export const CHOICE_COUNT = 4;
export function pickChoices(items, rand = Math.random, count = CHOICE_COUNT) {
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const good = shuffle(items.filter((i) => isHealthy(i.nutri_level)));
  const bad = shuffle(items.filter((i) => !isHealthy(i.nutri_level)));
  const picked = [];
  if (good.length) picked.push(good.shift());
  if (bad.length) picked.push(bad.shift());
  const rest = shuffle([...good, ...bad]);
  while (picked.length < count && rest.length) picked.push(rest.shift());
  return shuffle(picked);
}

// ---------- Penyimpanan di HP (per profil anak) ----------
const keyOf = (playerId) => `literasigizi.jeru.${playerId || 'tamu'}`;
const FOOD_CACHE_KEY = 'literasigizi.jeru.food';

export async function loadJeru(playerId) {
  try {
    const raw = await getItem(keyOf(playerId));
    return raw ? { ...INITIAL_STATE, ...JSON.parse(raw) } : { ...INITIAL_STATE };
  } catch {
    return { ...INITIAL_STATE };
  }
}

export async function saveJeru(playerId, state) {
  try {
    await setItem(keyOf(playerId), JSON.stringify(state));
  } catch {
    // penyimpanan gagal tidak boleh membuat app crash
  }
}

// Penilaian terakhir dari CekJajan disimpan, dipakai saat offline atau mitra mati.
// Hanya field yang perlu disimpan, karena SecureStore membatasi ukuran sekitar 2 KB.
export async function loadFoodCache() {
  try {
    const raw = await getItem(FOOD_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveFoodCache(data) {
  try {
    await setItem(FOOD_CACHE_KEY, JSON.stringify({
        items: data.items.map(({ id, name, nutri_level, label }) => ({ id, name, nutri_level, label })),
        credit: data.credit,
        savedAt: Date.now(),
      }));
  } catch {
    // abaikan
  }
}
