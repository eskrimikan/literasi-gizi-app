import { StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { usePath } from '../../components/PathView';
import { StoryBackdrop } from '../../components/StoryScene';
import { Mascot, PatternBg, TopicSticker } from '../../components/illustrations';
import { Button, ErrorState, Loading, Pill, Screen } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { findStory, groupStories, nextStory } from '../../data/stories';
import { colors, fonts, palette, radius, spacing, type } from '../../theme';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const PAPER = '#DDF0FF';

// Kartu kenangan saat satu cerita tamat: foto polaroid Jeru di latar ceritanya,
// lalu catatan harian Jeru tentang apa yang dipelajari. Mirip halaman buku harian.
export default function MemoryScreen() {
  const params = useLocalSearchParams();
  const { session } = useAuth();
  const playerId = params.playerId || session?.player?.id;
  const { data, error, load } = usePath(playerId);

  const stories = data ? groupStories(data.modules) : [];
  const story = data ? findStory(stories, params.storyId) : null;
  const next = story ? nextStory(stories, story.id) : null;
  const today = new Date();
  const day = String(today.getDate()).padStart(2, '0');

  const toMap = () => (router.canDismiss() ? router.dismissTo('/belajar') : router.replace('/belajar'));

  const footer = story ? (
    <View>
      {next && next.state === 'open' ? (
        <Pill label={`Cerita ${next.number}: ${next.title} sudah terbuka!`} tone="primary" icon="lock-open" style={styles.next} />
      ) : next && next.state === 'soon' ? (
        <Pill label={`Cerita ${next.number}: ${next.title} segera hadir`} tone="reward" icon="time-outline" style={styles.next} />
      ) : null}
      <Button title="Kembali ke peta" variant="reward" icon="map" onPress={toMap} />
    </View>
  ) : null;

  return (
    <Screen edges={['top', 'bottom']} bg={PAPER} topColor={PAPER} footer={footer}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <PatternBg type="grid" color="#9CCFF5" opacity={0.45} gap={34} id="kenangan-grid" />
      </View>
      {!data && !error ? <Loading label="Menyiapkan kenangan..." /> : null}
      {error ? <ErrorState message={error} onRetry={load} /> : null}

      {story ? (
        <View style={styles.page}>
          <Text style={styles.date}>
            {day}
            <Text style={styles.month}>/{MONTHS[today.getMonth()]}</Text>
          </Text>

          {/* Foto polaroid */}
          <View style={styles.polaroid}>
            <View style={styles.photo}>
              <StoryBackdrop place={story.scene} />
              <View style={styles.photoActors}>
                <View style={styles.stickerLeft}>
                  {story.items[0] ? <TopicSticker topic={story.items[0].topic} size={62} tilt={-10} /> : null}
                </View>
                <Mascot size={140} mood="party" />
                <View style={styles.stickerRight}>
                  {story.items[1] ? <TopicSticker topic={story.items[1].topic} size={56} tilt={8} /> : null}
                  {story.items[2] ? <TopicSticker topic={story.items[2].topic} size={56} tilt={-6} /> : null}
                </View>
              </View>
            </View>
            <View style={styles.heart} accessibilityLabel={`Cerita ${story.number}`}>
              <Ionicons name="heart" size={58} color={palette.berry} />
              <Text style={styles.heartText}>{story.number}</Text>
            </View>
          </View>

          {/* Catatan harian */}
          <View style={styles.note}>
            <View style={styles.holes}>
              {Array.from({ length: 9 }).map((_, i) => (
                <View key={i} style={styles.hole} />
              ))}
            </View>
            <View style={styles.noteTitleRow}>
              <Ionicons name="location" size={20} color={palette.danger} />
              <Text style={styles.noteTitle}>{story.memory ? story.memory.title : `${story.title} tamat!`}</Text>
            </View>
            <View style={styles.rule} />
            <Text style={styles.noteText}>{story.memory ? story.memory.text : story.ending}</Text>
            <View style={styles.noteFoot}>
              <Text style={styles.noteStory}>
                Cerita {story.number} · {story.title}
              </Text>
              <View style={styles.starRow}>
                <Ionicons name="star" size={16} color={palette.jeru} />
                <Text style={styles.starText}>
                  {story.stars}/{story.maxStars}
                </Text>
              </View>
            </View>
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingTop: spacing.sm, paddingBottom: spacing.md },
  date: { fontFamily: fonts.display, fontSize: 36, color: palette.blueDark, marginBottom: spacing.sm },
  month: { fontFamily: fonts.heading, fontSize: 20, color: palette.blueDark },

  polaroid: {
    backgroundColor: '#fff',
    padding: 12,
    paddingBottom: 18,
    borderRadius: radius.md,
    transform: [{ rotate: '-2.5deg' }],
    shadowColor: '#1D2B4F',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  photo: { height: 300, borderRadius: 6, overflow: 'hidden' },
  photoActors: { position: 'absolute', left: 0, right: 0, bottom: 40, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' },
  stickerLeft: { marginRight: -8, marginBottom: 54 },
  stickerRight: { marginLeft: -8, gap: 4 },
  heart: { position: 'absolute', top: -18, right: -10, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '8deg' }] },
  heartText: { position: 'absolute', fontFamily: fonts.display, fontSize: 22, color: '#fff', marginTop: -4 },

  note: {
    backgroundColor: '#fff',
    marginTop: -10,
    marginHorizontal: 6,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg + 6,
    paddingBottom: spacing.lg,
    transform: [{ rotate: '1.5deg' }],
    borderWidth: 2,
    borderColor: '#CFE6FA',
  },
  holes: { position: 'absolute', top: 8, left: 18, right: 18, flexDirection: 'row', justifyContent: 'space-between' },
  hole: { width: 14, height: 14, borderRadius: 7, backgroundColor: PAPER },
  noteTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  noteTitle: { ...type.h2, color: colors.text },
  rule: { height: 1, backgroundColor: '#E3EEF8', marginVertical: spacing.sm },
  noteText: { fontFamily: fonts.body, fontSize: 17, lineHeight: 26, color: colors.textMuted },
  noteFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md },
  noteStory: { fontFamily: fonts.bodyBold, fontSize: 13, color: palette.blueDark },
  starRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  starText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.textMuted },
  next: { alignSelf: 'center', marginBottom: spacing.sm },
});
