// Bintang di peta harus sama dengan bintang di layar hasil kuis.

import { starsFor } from '../src/utils/stars';

test('bintang modul mengikuti skor terbaik', () => {
  expect(starsFor(100)).toBe(3);
  expect(starsFor(90)).toBe(3);
  expect(starsFor(89)).toBe(2);
  expect(starsFor(75)).toBe(2);
  expect(starsFor(74)).toBe(1);
  expect(starsFor(70)).toBe(1);
  expect(starsFor(69)).toBe(0);
});
