import { storyPages } from '../src/utils/storyPages';

const md = `# Judul Modul

## Bab 1: Piring Jeru

Pagi itu Jeru lapar.
Ia mengambil piring.

## Makanan pokok

Makanan pokok memberi tenaga.

Contohnya nasi dan jagung.

## Ingat ya

Cuci tangan dulu.`;

test('setiap paragraf jadi satu halaman dengan judul bagiannya', () => {
  const pages = storyPages(md, { sourceRef: 'Permenkes 41/2014' });
  expect(pages.map((p) => p.heading)).toEqual(['Bab 1: Piring Jeru', 'Makanan pokok', 'Makanan pokok', 'Ingat ya', 'Siap kuis?']);
  expect(pages[0].text).toBe('Pagi itu Jeru lapar. Ia mengambil piring.');
  expect(pages.map((p) => p.kind)).toEqual(['story', 'learn', 'learn', 'remember', 'quiz']);
  expect(pages[pages.length - 1].source).toBe('Permenkes 41/2014');
});

test('materi kosong tetap punya halaman kuis', () => {
  expect(storyPages('', {})).toHaveLength(1);
});
