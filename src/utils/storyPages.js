// Mengubah materi modul (markdown sederhana dari server) menjadi halaman cerita.
// Setiap paragraf menjadi satu halaman, dengan judul bagian di atasnya.
// Judul utama ("# ...") dilewati karena sudah menjadi judul layar.
// Halaman terakhir mengajak anak mengerjakan kuis dan menampilkan sumber materi.
export function storyPages(markdown, { title, sourceRef } = {}) {
  const pages = [];
  let heading = title || '';
  String(markdown || '')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .forEach((block) => {
      if (block.startsWith('# ')) return;
      if (block.startsWith('#')) {
        heading = block.replace(/^#+\s*/, '');
        return;
      }
      pages.push({ kind: kindOf(heading, pages.length), heading, text: block.replace(/\s*\n\s*/g, ' ') });
    });
  pages.push({
    kind: 'quiz',
    heading: 'Siap kuis?',
    text: 'Kamu sudah membaca semua halaman. Soal kuis menyesuaikan jawabanmu, dan kalau salah, aku jelaskan. Lulus kuis membuka bab berikutnya!',
    source: sourceRef || null,
  });
  return pages;
}

// Jenis halaman menentukan gaya ilustrasi: pembuka cerita, penjelasan, atau pengingat.
function kindOf(heading, index) {
  if (index === 0 || /^Bab\b/i.test(heading)) return 'story';
  if (/ingat|tips/i.test(heading)) return 'remember';
  return 'learn';
}
