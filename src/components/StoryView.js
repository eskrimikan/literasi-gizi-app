import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, fonts, palette, radius, tones } from '../theme';
import { Mascot } from './illustrations';

// -----------------------------------------------------------------------------
// Pembatas cerita di peta belajar: papan judul cerita dan buku di awal cerita.
// -----------------------------------------------------------------------------

const toneOf = (story) => (story.state === 'locked' || story.state === 'soon' ? tones.locked : tones[story.tone] || tones.reward);

// Papan judul satu cerita, melintang di peta (mirip judul unit).
export function StoryBanner({ story, top }) {
  const t = toneOf(story);
  const soon = story.state === 'soon';
  return (
    <View
      style={[styles.banner, { top, backgroundColor: soon ? palette.paperWarm : t.main, borderBottomColor: t.dark }, soon && styles.bannerSoon]}
      accessibilityRole="header"
    >
      <View style={styles.flex}>
        <Text style={[styles.bannerEyebrow, soon && { color: colors.textFaint }]}>CERITA {story.number}</Text>
        <Text style={[styles.bannerTitle, soon && { color: colors.textMuted }]} numberOfLines={1}>
          {story.title}
        </Text>
      </View>
      <View style={[styles.bannerSide, { borderLeftColor: soon ? palette.line : t.dark }]}>
        {soon ? (
          <>
            <Ionicons name="time-outline" size={20} color={colors.textMuted} />
            <Text style={[styles.bannerMeta, { color: colors.textMuted }]}>Segera{'\n'}hadir</Text>
          </>
        ) : story.state === 'locked' ? (
          <Ionicons name="lock-closed" size={22} color="#fff" />
        ) : (
          <>
            <View style={styles.row}>
              <Ionicons name="star" size={16} color={palette.sun} />
              <Text style={styles.bannerMeta}>
                {story.stars}/{story.maxStars}
              </Text>
            </View>
            <Text style={styles.bannerMeta}>
              {story.done}/{story.total} bab
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

// Buku di awal cerita: menandai cerita baru dimulai. Ditekan untuk mulai membaca bab pertama.
export function BookNode({ story, x, y, onPress }) {
  const t = toneOf(story);
  const disabled = !onPress || story.state === 'locked' || story.state === 'soon';
  const label = story.state === 'soon' ? 'Segera hadir' : story.state === 'locked' ? 'Terkunci' : story.state === 'done' ? 'Baca lagi' : 'Mulai cerita';
  return (
    <View style={[styles.bookWrap, { left: x - 90, top: y - BOOK / 2 }]}>
      {story.state === 'open' || story.state === 'done' ? (
        <View style={styles.bookMascot} pointerEvents="none">
          <Mascot size={58} mood={story.state === 'done' ? 'party' : 'happy'} />
        </View>
      ) : null}
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={`Buku cerita ${story.number}, ${story.title}, ${label}`}
        style={({ pressed }) => [pressed && !disabled && { transform: [{ translateY: 3 }] }]}
      >
        {({ pressed }) => (
          <View style={[styles.book, { backgroundColor: t.main, borderBottomColor: t.dark, borderBottomWidth: pressed && !disabled ? 3 : 8 }]}>
            <View style={styles.bookInner}>
              <Ionicons name={story.state === 'soon' ? 'book-outline' : 'book'} size={40} color={story.state === 'soon' ? palette.lockedDark : t.dark} />
            </View>
            {story.state === 'locked' || story.state === 'soon' ? (
              <View style={styles.lockBadge}>
                <Ionicons name={story.state === 'soon' ? 'time' : 'lock-closed'} size={13} color="#fff" />
              </View>
            ) : null}
          </View>
        )}
      </Pressable>
      <Text style={[styles.bookLabel, { color: disabled ? colors.textFaint : t.dark }]}>{label}</Text>
    </View>
  );
}

const BOOK = 96;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center' },
  banner: {
    position: 'absolute',
    left: 12,
    right: 12,
    height: 78,
    borderRadius: radius.lg,
    borderBottomWidth: 6,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    zIndex: 3,
  },
  bannerSoon: { borderWidth: 2, borderStyle: 'dashed', borderColor: palette.lineStrong, borderBottomWidth: 2 },
  bannerEyebrow: { fontFamily: fonts.bodyBold, fontSize: 12, letterSpacing: 1, color: 'rgba(255,255,255,0.8)' },
  bannerTitle: { fontFamily: fonts.display, fontSize: 22, lineHeight: 27, color: '#fff' },
  bannerSide: {
    alignSelf: 'stretch',
    width: 78,
    borderLeftWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerMeta: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 15, color: '#fff', textAlign: 'center', marginLeft: 3 },

  bookWrap: { position: 'absolute', width: 180, alignItems: 'center' },
  bookMascot: { position: 'absolute', left: -14, top: 18 },
  book: { width: BOOK, height: BOOK, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  bookInner: {
    width: BOOK - 18,
    height: BOOK - 18,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBadge: {
    position: 'absolute',
    right: -4,
    top: -4,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: palette.lockedDark,
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookLabel: { fontFamily: fonts.heading, fontSize: 14, marginTop: 6 },
});
