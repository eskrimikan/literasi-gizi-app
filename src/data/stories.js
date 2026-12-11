import { starsFor } from '../utils/stars';

// Buku cerita: beberapa modul digabung menjadi satu cerita bersama Jeru.
// Urutan modul di sini mengikuti urutan modul di server, jadi aturan buka kunci
// tetap dari server (modul berikutnya terbuka setelah modul sebelumnya lulus).
// Cerita dengan comingSoon: true tampil sebagai "Segera hadir".
// scene: latar gambar di halaman bacaan (home = di dalam rumah, outdoor = di luar).
export const STORIES = [
  {
    id: 'piring-jeru',
    number: 1,
    title: 'Piring Jeru',
    tagline: 'Bantu Jeru mengisi piringnya',
    tone: 'success',
    scene: 'home',
    modules: ['mengenal-kelompok-makanan', 'sayur-buah-setiap-hari', 'protein-hebat'],
    intro:
      'Perut Jeru berbunyi, tapi piringnya masih kosong. Jeru belum tahu makanan apa saja yang harus ada di piring. Ayo temani Jeru mengenal makanan pokok, sayur, buah, dan lauk pauk supaya piringnya penuh dan seimbang!',
    ending:
      'Piring Jeru sekarang penuh dan seimbang. Setengah piring sayur dan buah, setengahnya lagi makanan pokok dan lauk pauk. Jeru jadi kuat dan siap bermain. Terima kasih sudah menemani Jeru!',
    memory: {
      title: 'Piringku penuh!',
      text: 'Hari ini aku belajar mengisi piring. Setengahnya sayur dan buah, setengahnya lagi nasi dan lauk. Tempe dan telur bikin aku kuat. Perutku kenyang, dan aku siap main lagi!',
    },
  },
  {
    id: 'detektif-jajan',
    number: 2,
    title: 'Detektif Jajan',
    tagline: 'Selidiki minuman dan label kemasan',
    tone: 'primary',
    scene: 'outdoor',
    modules: ['air-putih-sahabatku', 'awas-minuman-manis', 'membaca-label-gizi'],
    intro:
      'Di kantin sekolah banyak minuman berwarna cerah dan camilan berbungkus lucu. Mana yang aman untuk tubuh? Jeru memakai topi detektif dan kaca pembesar. Ayo bantu Jeru menyelidiki!',
    ending:
      'Kasus terpecahkan! Jeru sekarang tahu air putih adalah minuman terbaik, minuman kemasan perlu diperhatikan gulanya, dan label gizi bisa dibaca seperti petunjuk detektif. Terima kasih, Detektif!',
    memory: {
      title: 'Kasus terpecahkan!',
      text: 'Botol minumku selalu berisi air putih. Di kantin aku memperhatikan minuman kemasan yang manis, lalu membaca labelnya seperti petunjuk rahasia. Sekarang aku detektif jajan!',
    },
  },
  {
    id: 'bekal-petualang',
    number: 3,
    title: 'Bekal Petualang',
    tagline: 'Jeru menyiapkan bekal sekolah',
    tone: 'mascot',
    comingSoon: true,
    modules: [],
  },
];

const slugOf = (module) => module.slug || String(module.id || '').replace(/^mod_/, '');

// Gabungkan daftar modul dari server ke dalam cerita.
// Modul yang belum masuk cerita mana pun dikumpulkan di cerita "Petualangan Lain"
// supaya tidak hilang dari aplikasi.
export function groupStories(modules) {
  const bySlug = new Map(modules.map((m) => [slugOf(m), m]));
  const used = new Set();
  const stories = STORIES.map((story) => {
    const items = story.modules.map((slug) => bySlug.get(slug)).filter(Boolean);
    items.forEach((m) => used.add(slugOf(m)));
    return summarize({ ...story, items });
  });
  const extras = modules.filter((m) => !used.has(slugOf(m)));
  if (extras.length) {
    stories.splice(stories.length - stories.filter((s) => s.comingSoon).length, 0, summarize({
      id: 'lainnya',
      number: stories.length + 1,
      title: 'Petualangan Lain',
      tagline: 'Modul tambahan',
      tone: 'reward',
      modules: extras.map(slugOf),
      items: extras,
    }));
  }
  return stories;
}

function summarize(story) {
  const total = story.items.length;
  const done = story.items.filter((m) => m.status === 'selesai').length;
  const stars = story.items.reduce((sum, m) => sum + (m.status === 'selesai' ? starsFor(m.best_score) : 0), 0);
  let state = 'locked';
  if (story.comingSoon || total === 0) state = 'soon';
  else if (done === total) state = 'done';
  else if (story.items.some((m) => m.status !== 'terkunci')) state = 'open';
  return { ...story, total, done, stars, maxStars: total * 3, state };
}

export const findStory = (stories, id) => stories.find((s) => s.id === id) || null;

// Cerita yang memuat modul ini (dipakai layar hasil kuis).
export const storyOfModule = (moduleIdOrSlug) => {
  const slug = String(moduleIdOrSlug || '').replace(/^mod_/, '');
  return STORIES.find((s) => s.modules.includes(slug)) || null;
};

// Cerita berikutnya setelah cerita ini (bisa "segera hadir").
export const nextStory = (stories, id) => {
  const i = stories.findIndex((s) => s.id === id);
  return i >= 0 ? stories[i + 1] || null : null;
};

// Nomor bab sebuah modul di dalam ceritanya (mulai dari 1), atau null.
export const chapterOfModule = (moduleIdOrSlug) => {
  const slug = String(moduleIdOrSlug || '').replace(/^mod_/, '');
  const story = storyOfModule(slug);
  return story ? story.modules.indexOf(slug) + 1 : null;
};

// Cerita yang selesai saat modul ini lulus, yaitu kalau modul ini bab terakhirnya.
export const storyFinishedBy = (moduleIdOrSlug) => {
  const slug = String(moduleIdOrSlug || '').replace(/^mod_/, '');
  const story = storyOfModule(slug);
  return story && story.modules[story.modules.length - 1] === slug ? story : null;
};
