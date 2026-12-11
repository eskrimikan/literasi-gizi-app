import { StyleSheet, View } from 'react-native';
import { palette } from '../theme';
import { Bush, Cloud, Flower, Tree } from './illustrations';

// Latar di luar rumah: langit biru polos dengan matahari dan awan, bukit, pohon.
function Outdoor() {
  return (
    <>
      <View style={[styles.sunHalo, { right: 22 }]}>
        <View style={styles.sun} />
      </View>
      <View style={[styles.abs, { top: 30, left: 18 }]}>
        <Cloud width={96} />
      </View>
      <View style={[styles.abs, { top: 96, left: '32%' }]}>
        <Cloud width={70} />
      </View>
      <View style={styles.hillBack} />
      <View style={styles.hill} />
      <View style={[styles.abs, { bottom: 92, left: 16 }]}>
        <Tree size={54} />
      </View>
      <View style={[styles.abs, { bottom: 64, left: '72%' }]}>
        <Bush size={60} />
      </View>
      <View style={[styles.abs, { bottom: 52, left: '46%' }]}>
        <Flower size={18} />
      </View>
    </>
  );
}

// Latar di dalam rumah: dinding, jendela bertirai, jam dinding, lantai kayu, karpet, dan tanaman.
function Home() {
  return (
    <>
      <View style={styles.wallStripe} />
      <View style={styles.window}>
        <View style={styles.windowGlass}>
          <View style={styles.windowSun} />
          <View style={[styles.abs, { top: 30, left: 8 }]}>
            <Cloud width={46} />
          </View>
          <View style={styles.windowBarV} />
          <View style={styles.windowBarH} />
        </View>
        <View style={[styles.curtain, { left: -14 }]} />
        <View style={[styles.curtain, { right: -14 }]} />
        <View style={styles.curtainRod} />
      </View>
      <View style={styles.clock}>
        <View style={[styles.hand, { height: 14, transform: [{ rotate: '0deg' }] }]} />
        <View style={[styles.hand, { height: 10, transform: [{ rotate: '90deg' }] }]} />
      </View>
      <View style={styles.floor}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[styles.board, { left: `${i * 25 + 12}%` }]} />
        ))}
      </View>
      <View style={styles.rug} />
      <View style={styles.plant}>
        <Bush size={46} color={palette.leaf} />
        <View style={styles.pot} />
      </View>
    </>
  );
}

// Latar gambar cerita. Mengisi seluruh wadahnya (position absolute).
// place: 'home' (di dalam rumah) atau 'outdoor' (di luar).
export function StoryBackdrop({ place }) {
  const home = place === 'home';
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: home ? WALL : palette.blueSoft }]} pointerEvents="none">
      {home ? <Home /> : <Outdoor />}
    </View>
  );
}

const WALL = '#FFEFD9';
const WOOD = '#E4B47E';
const WOOD_DARK = '#C98F52';

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  sunHalo: {
    position: 'absolute',
    top: 18,
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: 'rgba(255,204,46,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sun: { width: 58, height: 58, borderRadius: 29, backgroundColor: palette.sun, borderWidth: 4, borderColor: '#FFE07A' },
  hillBack: {
    position: 'absolute',
    left: '-30%',
    right: '10%',
    bottom: -150,
    height: 300,
    borderRadius: 999,
    backgroundColor: palette.meadowDark,
  },
  hill: {
    position: 'absolute',
    left: '-10%',
    right: '-40%',
    bottom: -190,
    height: 300,
    borderRadius: 999,
    backgroundColor: palette.meadow,
  },
  wallStripe: { position: 'absolute', left: 0, right: 0, bottom: 116, height: 14, backgroundColor: '#F6DDBD' },
  window: { position: 'absolute', top: 30, left: 28, width: 128, height: 104 },
  windowGlass: {
    flex: 1,
    backgroundColor: palette.blueSoft,
    borderWidth: 7,
    borderColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
  },
  windowSun: { position: 'absolute', top: 8, right: 10, width: 26, height: 26, borderRadius: 13, backgroundColor: palette.sun },
  windowBarV: { position: 'absolute', top: 0, bottom: 0, left: '50%', width: 5, marginLeft: -2.5, backgroundColor: '#fff' },
  windowBarH: { position: 'absolute', left: 0, right: 0, top: '50%', height: 5, marginTop: -2.5, backgroundColor: '#fff' },
  curtain: { position: 'absolute', top: -6, width: 26, height: 118, borderRadius: 10, backgroundColor: palette.berrySoft, borderWidth: 2, borderColor: '#F7C7D6' },
  curtainRod: { position: 'absolute', top: -12, left: -24, right: -24, height: 6, borderRadius: 3, backgroundColor: WOOD_DARK },
  clock: {
    position: 'absolute',
    top: 40,
    right: 34,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#fff',
    borderWidth: 5,
    borderColor: WOOD_DARK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hand: { position: 'absolute', width: 3, borderRadius: 2, backgroundColor: palette.ink, bottom: '50%', transformOrigin: 'bottom center' },
  floor: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 118, backgroundColor: WOOD, borderTopWidth: 5, borderTopColor: WOOD_DARK },
  board: { position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: 'rgba(150,95,40,0.25)' },
  rug: { position: 'absolute', bottom: 44, left: '18%', right: '18%', height: 46, borderRadius: 999, backgroundColor: palette.blueMist, borderWidth: 4, borderColor: palette.blueSoft },
  plant: { position: 'absolute', right: 18, bottom: 84, alignItems: 'center' },
  pot: { width: 38, height: 30, marginTop: -6, backgroundColor: palette.jeruDark, borderBottomLeftRadius: 10, borderBottomRightRadius: 10, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
});
