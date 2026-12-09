import {
  CURE_NEEDED,
  INITIAL_STATE,
  MAX_ENERGY,
  MIN_QUIZ_ENERGY,
  QUIZ_COST,
  HEALTHY_GAIN,
  needsFood,
  afterQuiz,
  canFeed,
  feed,
  moodOf,
  pickChoices,
  blocksQuiz,
} from '../src/services/jeru';

// Aturan mini-game "Beri makan Jeru".
const s0 = { ...INITIAL_STATE, energy: 50 };

test('kuis butuh energi minimal 60, satu kuis memakai 40, tiga makanan bergizi cukup dari nol', () => {
  expect(MIN_QUIZ_ENERGY).toBe(60);
  expect(QUIZ_COST).toBe(40);
  expect(needsFood({ ...s0, energy: 59 })).toBe(true);
  expect(needsFood({ ...s0, energy: 60 })).toBe(false);
  const fed = feedMany({ ...s0, energy: 0 }, ['A', 'B', 'A']).state;
  expect(fed.energy).toBe(3 * HEALTHY_GAIN);
  expect(needsFood(fed)).toBe(false);
  expect(needsFood(afterQuiz(fed, 'k'))).toBe(true);
});
const feedMany = (state, levels) => levels.reduce((acc, lv) => feed(acc.state, lv), { state, event: null });

test('energi berkurang setiap selesai kuis, sekali per kuis', () => {
  const full = { ...s0, energy: 100 };
  const a = afterQuiz(full, 'kuis-1');
  expect(a.energy).toBe(100 - QUIZ_COST);
  expect(afterQuiz(a, 'kuis-1')).toBe(a);
  expect(afterQuiz(a, 'kuis-2').energy).toBe(100 - 2 * QUIZ_COST);
});

test('energi tidak pernah di bawah 0 atau di atas maksimum', () => {
  expect(afterQuiz({ ...s0, energy: 30 }, 'k').energy).toBe(0);
  expect(feed({ ...s0, energy: 95 }, 'A').state.energy).toBe(MAX_ENERGY);
});

test('makanan C/D dua kali belum berefek, yang ketiga membuat sakit', () => {
  const two = feedMany(s0, ['D', 'C']);
  expect(two.state.sick).toBe(false);
  expect(two.event).toBe('junk-warning');
  const three = feed(two.state, 'D');
  expect(three.state.sick).toBe(true);
  expect(three.event).toBe('sick');
  expect(moodOf(three.state)).toBe('sick');
});

test('makanan bergizi di tengah mengulang hitungan jajan', () => {
  const r = feedMany(s0, ['D', 'D', 'A', 'D', 'D']);
  expect(r.state.sick).toBe(false);
});

test('sembuh setelah dua makanan bergizi', () => {
  const sick = feedMany(s0, ['D', 'D', 'D']).state;
  const one = feed(sick, 'B');
  expect(one.event).toBe('healing');
  expect(one.state.sick).toBe(true);
  const two = feed(one.state, 'A');
  expect(CURE_NEEDED).toBe(2);
  expect(two.event).toBe('cured');
  expect(two.state.sick).toBe(false);
  expect(two.state.junkStreak).toBe(0);
});

test('makanan C/D saat sakit mengulang hitungan obat', () => {
  const sick = feedMany(s0, ['D', 'D', 'D']).state;
  const healing = feed(sick, 'A').state;
  const back = feed(healing, 'C');
  expect(back.event).toBe('still-sick');
  expect(back.state.cure).toBe(0);
});

test('hanya bisa diberi makan kalau belum kenyang atau sedang sakit', () => {
  expect(canFeed({ ...s0, energy: MAX_ENERGY })).toBe(false);
  expect(canFeed({ ...s0, energy: MAX_ENERGY, sick: true })).toBe(true);
  expect(canFeed(s0)).toBe(true);
});

test('pilihan makanan selalu memuat yang bergizi dan yang kurang bergizi', () => {
  const items = [
    { id: 'air', nutri_level: 'A' },
    { id: 'sayur', nutri_level: 'B' },
    { id: 'soda', nutri_level: 'D' },
    { id: 'keripik', nutri_level: 'D' },
    { id: 'permen', nutri_level: 'C' },
  ];
  for (let i = 0; i < 20; i += 1) {
    const c = pickChoices(items);
    expect(c).toHaveLength(4);
    expect(c.some((x) => ['A', 'B'].includes(x.nutri_level))).toBe(true);
    expect(c.some((x) => ['C', 'D'].includes(x.nutri_level))).toBe(true);
    expect(new Set(c.map((x) => x.id)).size).toBe(4);
  }
});

test('Jeru yang sakit menahan kuis walau energinya penuh', () => {
  expect(blocksQuiz({ ...s0, energy: 100, sick: true })).toBe(true);
  expect(blocksQuiz({ ...s0, energy: 100 })).toBe(false);
  expect(blocksQuiz({ ...s0, energy: 50 })).toBe(true);
});
