import { colors } from '../theme';

// Opsi bersama untuk tab mode anak dan orang tua. Judul halaman digambar sendiri
// di setiap layar (HeroHeader), jadi header bawaan disembunyikan.
export function tabOptions() {
  return {
    headerShown: false,
    sceneStyle: { backgroundColor: colors.background },
  };
}
