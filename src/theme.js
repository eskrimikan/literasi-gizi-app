// =============================================================================
// Design system LiterasiGizi: "Piring Ceria"
// -----------------------------------------------------------------------------
// Satu sumber token untuk seluruh aplikasi. Komponen di src/components/ui.js dan
// ilustrasi di src/components/illustrations.js hanya mengambil nilai dari sini.
//
// Prinsip:
// 1. Biru dan kuning adalah pasangan utama: biru untuk aksi dan identitas,
//    kuning untuk hadiah dan ajakan bermain. Oranye khusus untuk Jeru si maskot.
// 2. Hijau dan merah hanya untuk arti (benar/salah, selesai/bahaya).
// 3. Kedalaman lewat "pijakan" bawah (ledge) pada elemen yang bisa ditekan,
//    dan bayangan lembut pada kartu informasi.
// =============================================================================

export const palette = {
  ink: '#1D2B4F',
  inkSoft: '#56637F',
  inkFaint: '#9AA4BA',

  cream: '#FFF9EF',
  paper: '#FFFFFF',
  paperWarm: '#FBF2E4',
  line: '#EDE3D3',
  lineStrong: '#E0D1BA',

  blue: '#2C9CF6',
  blueDark: '#1B7DD4',
  blueDeep: '#1666AE',
  blueSky: '#5CBDFF',
  blueSoft: '#E1F2FF',
  blueMist: '#BEE2FF',

  sun: '#FFCC2E',
  sunDark: '#E5A300',
  sunSoft: '#FFF3C7',

  jeru: '#FF8A2A',
  jeruDark: '#DB6812',
  jeruSoft: '#FFE9D6',

  leaf: '#2DBE6C',
  leafDark: '#1E9653',
  leafSoft: '#DCF5E6',

  berry: '#FF6699',
  berryDark: '#DF4479',
  berrySoft: '#FFE3EC',

  sky: '#1FC3D6',
  skyDark: '#0C98AB',
  skySoft: '#DBF7FA',

  danger: '#EF4E57',
  dangerDark: '#C5333B',
  dangerSoft: '#FFE3E4',

  locked: '#C3CAD8',
  lockedDark: '#A3ADC0',
  lockedSoft: '#EEF1F6',

  meadow: '#E5F3D9',
  meadowDark: '#CDE7B8',
  road: '#FFF1DA',
  roadEdge: '#EBD3AC',

  white: '#FFFFFF',
};

// Nama semantik yang dipakai layar. Hindari memakai palette langsung di layar.
export const colors = {
  background: palette.cream,
  surface: palette.paper,
  surfaceWarm: palette.paperWarm,
  border: palette.line,
  borderStrong: palette.lineStrong,
  text: palette.ink,
  textMuted: palette.inkSoft,
  textFaint: palette.inkFaint,

  primary: palette.blue,
  primaryDark: palette.blueDark,
  primaryDeep: palette.blueDeep,
  primarySoft: palette.blueSoft,
  primaryMist: palette.blueMist,

  reward: palette.sun,
  rewardDark: palette.sunDark,
  rewardSoft: palette.sunSoft,

  mascot: palette.jeru,
  mascotDark: palette.jeruDark,
  mascotSoft: palette.jeruSoft,

  success: palette.leaf,
  successDark: palette.leafDark,
  successSoft: palette.leafSoft,

  accent: palette.berry,
  accentDark: palette.berryDark,
  accentSoft: palette.berrySoft,

  info: palette.sky,
  infoDark: palette.skyDark,
  infoSoft: palette.skySoft,

  danger: palette.danger,
  dangerDark: palette.dangerDark,
  dangerSoft: palette.dangerSoft,

  locked: palette.locked,
  lockedDark: palette.lockedDark,
  lockedSoft: palette.lockedSoft,

  white: palette.white,
  ink: palette.ink,
};

// Fredoka untuk judul (bulat, ceria). Nunito untuk teks bacaan (jelas untuk anak).
export const fonts = {
  display: 'Fredoka_700Bold',
  heading: 'Fredoka_600SemiBold',
  headingMedium: 'Fredoka_500Medium',
  body: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_800ExtraBold',
  bodyHeavy: 'Nunito_900Black',
};

// Skala tipografi. Dipakai lewat komponen teks di ui.js.
export const type = {
  display: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38 },
  h1: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32 },
  h2: { fontFamily: fonts.heading, fontSize: 21, lineHeight: 27 },
  h3: { fontFamily: fonts.heading, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  smallStrong: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, letterSpacing: 0.6 },
  number: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28 },
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
  pill: 999,
};

// Bayangan lembut untuk kartu informasi (boxShadow: RN arsitektur baru dan web).
export const shadow = {
  none: {},
  sm: { boxShadow: '0px 2px 6px rgba(29, 43, 79, 0.06)' },
  md: { boxShadow: '0px 8px 20px rgba(29, 43, 79, 0.08)' },
  lg: { boxShadow: '0px 16px 32px rgba(29, 43, 79, 0.12)' },
};

// Tebal pijakan bawah untuk elemen yang bisa ditekan.
export const ledge = { sm: 3, md: 5, lg: 7 };

// Pasangan warna siap pakai untuk tombol, kartu berwarna, dan ikon.
// main = isi, dark = pijakan/teks tegas, soft = latar lembut, on = warna teks di atas main.
export const tones = {
  primary: { main: palette.blue, dark: palette.blueDark, soft: palette.blueSoft, on: palette.white },
  reward: { main: palette.sun, dark: palette.sunDark, soft: palette.sunSoft, on: palette.ink },
  mascot: { main: palette.jeru, dark: palette.jeruDark, soft: palette.jeruSoft, on: palette.white },
  success: { main: palette.leaf, dark: palette.leafDark, soft: palette.leafSoft, on: palette.white },
  accent: { main: palette.berry, dark: palette.berryDark, soft: palette.berrySoft, on: palette.white },
  info: { main: palette.sky, dark: palette.skyDark, soft: palette.skySoft, on: palette.white },
  danger: { main: palette.danger, dark: palette.dangerDark, soft: palette.dangerSoft, on: palette.white },
  neutral: { main: palette.paper, dark: palette.lineStrong, soft: palette.paperWarm, on: palette.ink },
  locked: { main: palette.locked, dark: palette.lockedDark, soft: palette.lockedSoft, on: palette.white },
};

// Warna per topik modul.
export const topicTones = {
  jajanan: tones.reward,
  'sayur-buah': tones.success,
  protein: tones.mascot,
  'air-putih': tones.info,
  'minuman-manis': tones.accent,
  'label-gizi': tones.primary,
};

export const topicTone = (topic) => topicTones[topic] || tones.reward;
