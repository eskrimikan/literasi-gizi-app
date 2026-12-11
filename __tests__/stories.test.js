import { groupStories, nextStory, storyOfModule } from '../src/data/stories';

const mod = (slug, status, best_score = 0) => ({ id: `mod_${slug}`, slug, title: slug, topic: 'jajanan', status, best_score });
const all = (statuses) =>
  ['mengenal-kelompok-makanan', 'sayur-buah-setiap-hari', 'protein-hebat', 'air-putih-sahabatku', 'awas-minuman-manis', 'membaca-label-gizi'].map(
    (slug, i) => mod(slug, statuses[i][0], statuses[i][1])
  );

test('modul dikelompokkan ke cerita dan status cerita mengikuti modulnya', () => {
  const stories = groupStories(
    all([['selesai', 95], ['selesai', 80], ['berjalan'], ['terkunci'], ['terkunci'], ['terkunci']])
  );
  const [s1, s2, s3] = stories;
  expect(s1.items).toHaveLength(3);
  expect(s1.state).toBe('open');
  expect(s1.done).toBe(2);
  expect(s1.stars).toBe(5); // 3 bintang + 2 bintang
  expect(s1.maxStars).toBe(9);
  expect(s2.state).toBe('locked');
  expect(s3.state).toBe('soon');
});

test('cerita tamat kalau semua babnya selesai, dan cerita berikutnya terbuka', () => {
  const stories = groupStories(
    all([['selesai', 70], ['selesai', 70], ['selesai', 70], ['berjalan'], ['terkunci'], ['terkunci']])
  );
  expect(stories[0].state).toBe('done');
  expect(stories[1].state).toBe('open');
  expect(nextStory(stories, 'piring-jeru').id).toBe('detektif-jajan');
});

test('modul baru yang belum masuk cerita tidak hilang', () => {
  const stories = groupStories([...all([['selesai'], ['selesai'], ['selesai'], ['selesai'], ['selesai'], ['selesai']]), mod('bekal-sehat', 'berjalan')]);
  const extra = stories.find((s) => s.id === 'lainnya');
  expect(extra.items.map((m) => m.slug)).toEqual(['bekal-sehat']);
  expect(stories[stories.length - 1].state).toBe('soon'); // "segera hadir" tetap paling akhir
});

test('cerita dari id modul', () => {
  expect(storyOfModule('mod_awas-minuman-manis').id).toBe('detektif-jajan');
  expect(storyOfModule('tidak-ada')).toBeNull();
});

test('cerita tamat hanya saat bab terakhirnya lulus', () => {
  const { storyFinishedBy, chapterOfModule } = require('../src/data/stories');
  expect(storyFinishedBy('mod_protein-hebat').id).toBe('piring-jeru');
  expect(storyFinishedBy('mod_sayur-buah-setiap-hari')).toBeNull();
  expect(chapterOfModule('mod_awas-minuman-manis')).toBe(2);
});
