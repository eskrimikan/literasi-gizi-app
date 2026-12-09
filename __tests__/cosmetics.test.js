import { AVATARS, BACKGROUNDS, countEarned, isUnlocked, newRewards, validChoice } from '../src/services/cosmetics';
import { INITIAL_STATE, MIN_QUIZ_ENERGY, needsFood } from '../src/services/jeru';

// Hadiah lencana dan gerbang energi sebelum kuis.
test('ada 9 avatar dan 9 latar: satu bawaan dan satu per lencana', () => {
  expect(AVATARS).toHaveLength(9);
  expect(BACKGROUNDS).toHaveLength(9);
  expect(BACKGROUNDS[0].id).toBe('polos');
  expect(BACKGROUNDS[8].id).toBe('rumah');
});

test('item ke-i terbuka setelah punya i lencana', () => {
  expect(isUnlocked(0, 0)).toBe(true);
  expect(isUnlocked(1, 0)).toBe(false);
  expect(isUnlocked(3, 3)).toBe(true);
  expect(isUnlocked(4, 3)).toBe(false);
});

test('hadiah baru dihitung dari kenaikan jumlah lencana', () => {
  expect(newRewards(0, 1).map((r) => r.index)).toEqual([1]);
  expect(newRewards(2, 4).map((r) => r.background.id)).toEqual(['makanan', 'langit']);
  expect(newRewards(3, 3)).toEqual([]);
  expect(newRewards(7, 12).map((r) => r.index)).toEqual([8]);
});

test('jumlah lencana dihitung dari field earned', () => {
  expect(countEarned([{ earned: 1 }, { earned: 0 }, { earned: true }])).toBe(2);
  expect(countEarned(null)).toBe(0);
});

test('pilihan yang belum terbuka kembali ke bawaan', () => {
  expect(validChoice(5, 2)).toBe(0);
  expect(validChoice(2, 2)).toBe(2);
  expect(validChoice(undefined, 2)).toBe(0);
});

test('kuis ditahan kalau energi Jeru di bawah batas minimal', () => {
  expect(needsFood({ ...INITIAL_STATE, energy: MIN_QUIZ_ENERGY - 1 })).toBe(true);
  expect(needsFood({ ...INITIAL_STATE, energy: MIN_QUIZ_ENERGY })).toBe(false);
});
