import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ContentApi } from '../../services/ApiService';
import { Mascot, TopicSticker } from '../../components/illustrations';
import { StoryBackdrop } from '../../components/StoryScene';
import { Button, ErrorState, Loading } from '../../components/ui';
import { colors, fonts, palette, radius, spacing, topicTone } from '../../theme';
import { friendlyError } from '../../utils/labels';
import { storyPages } from '../../utils/storyPages';
import { chapterOfModule, storyOfModule } from '../../data/stories';
import { useFeedGate } from '../../components/JeruGate';

// Suasana Jeru per jenis halaman.
const MOOD = { story: 'wave', learn: 'happy', remember: 'party', quiz: 'party' };

// Ilustrasi satu halaman. Latarnya sama untuk semua halaman dalam satu cerita;
// hanya Jeru dan stiker topik yang bertukar posisi tiap halaman.
function Scene({ topic, page, index, tone, place }) {
  const flip = index % 2 === 1;
  const home = place === 'home';
  return (
    <View style={styles.scene} pointerEvents="none">
      <StoryBackdrop place={place} />
      <View style={[styles.actors, { bottom: home ? 50 : 34 }, flip && styles.actorsFlip]}>
        <Mascot size={150} mood={MOOD[page.kind] || 'happy'} />
        <View style={[styles.sticker, flip ? styles.stickerFlip : null]}>
          {page.kind === 'quiz' ? (
            <View style={[styles.quizBadge, { backgroundColor: tone.main, borderBottomColor: tone.dark }]}>
              <Ionicons name="help" size={46} color="#fff" />
            </View>
          ) : (
            <TopicSticker topic={topic} size={96} tilt={flip ? 8 : -8} />
          )}
        </View>
      </View>
    </View>
  );
}

// Materi satu modul dibaca seperti buku cerita bergambar: satu paragraf per halaman,
// geser atau tekan panah untuk pindah halaman, lalu mulai kuis di halaman terakhir.
export default function ModuleScreen() {
  const { moduleId, playerId } = useLocalSearchParams();
  const [module, setModule] = useState(null);
  const [error, setError] = useState(null);
  const [index, setIndex] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;

  const load = useCallback(async () => {
    try {
      setError(null);
      setModule(await ContentApi.module(moduleId));
    } catch (e) {
      setError(friendlyError(e, 'Gagal memuat materi.'));
    }
  }, [moduleId]);

  useEffect(() => {
    load();
  }, [load]);

  // Kuis hanya bisa dimulai kalau Jeru punya cukup energi.
  const [checkEnergy, feedModal] = useFeedGate(playerId);

  // Halaman pertama diberi judul cerita dan nomor bab, misalnya "Detektif Jajan · Bab 2".
  const story = storyOfModule(moduleId);
  const chapter = chapterOfModule(moduleId);
  const pages = useMemo(() => {
    if (!module) return [];
    const list = storyPages(module.content_md, { title: module.title, sourceRef: module.source_ref });
    if (story && list[0] && list[0].kind === 'story') list[0] = { ...list[0], heading: `${story.title} · Bab ${chapter}` };
    return list;
  }, [module, story, chapter]);
  const last = pages.length - 1;

  const goTo = useCallback(
    (next) => {
      if (next < 0 || next > last) return;
      Animated.timing(fade, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => {
        setIndex(next);
        Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
      });
    },
    [fade, last]
  );

  // Geser ke kiri untuk halaman berikutnya, ke kanan untuk halaman sebelumnya.
  const indexRef = useRef(0);
  indexRef.current = index;
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderRelease: (_, g) => {
          if (g.dx < -50) goTo(indexRef.current + 1);
          else if (g.dx > 50) goTo(indexRef.current - 1);
        },
      }),
    [goTo]
  );

  const startQuiz = () =>
    checkEnergy(() => router.push({ pathname: '/kuis/[moduleId]', params: { moduleId, playerId } }));

  if (!module && !error) return <Loading label="Membuka buku cerita..." />;

  const tone = topicTone(module ? module.topic : 'jajanan');
  const page = pages[index];

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: tone.soft }]} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />
      {feedModal}

      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Tutup buku" style={styles.close}>
          <Ionicons name="close" size={24} color={colors.text} />
        </Pressable>
        <View style={styles.progress} accessibilityLabel={`Halaman ${index + 1} dari ${pages.length}`}>
          {pages.map((p, i) => (
            <View key={i} style={[styles.seg, { backgroundColor: i <= index ? tone.main : 'rgba(29,43,79,0.12)' }]} />
          ))}
        </View>
      </View>

      {error ? (
        <View style={styles.pad}>
          <ErrorState message={error} onRetry={load} />
        </View>
      ) : null}

      {page ? (
        <View style={styles.flex} {...pan.panHandlers}>
          <Text style={styles.moduleTitle} numberOfLines={1}>
            {module.title}
          </Text>
          <Animated.View style={[styles.flex, { opacity: fade }]}>
            <Scene topic={module.topic} page={page} index={index} tone={tone} place={story ? story.scene : 'outdoor'} />

            <View style={styles.cardWrap}>
              <View style={styles.card}>
                <Text style={[styles.heading, { color: tone.dark }]}>{page.heading}</Text>
                <Text style={styles.text}>{page.text}</Text>
                {page.source ? (
                  <View style={styles.source}>
                    <Ionicons name="library-outline" size={14} color={colors.textFaint} />
                    <Text style={styles.sourceText}>Sumber: {page.source}</Text>
                  </View>
                ) : null}
              </View>
              {index > 0 ? (
                <Pressable onPress={() => goTo(index - 1)} accessibilityRole="button" accessibilityLabel="Halaman sebelumnya" style={[styles.arrow, styles.arrowLeft]}>
                  <Ionicons name="play-back" size={18} color={tone.dark} />
                </Pressable>
              ) : null}
              {index < last ? (
                <Pressable onPress={() => goTo(index + 1)} accessibilityRole="button" accessibilityLabel="Halaman berikutnya" style={[styles.arrow, styles.arrowRight]}>
                  <Ionicons name="play-forward" size={18} color={tone.dark} />
                </Pressable>
              ) : null}
            </View>
          </Animated.View>

          <View style={styles.footer}>
            {index === last ? (
              <Button title="Mulai kuis" variant="reward" size="lg" iconRight="arrow-forward" onPress={startQuiz} />
            ) : (
              <Text style={styles.pageCount}>
                Halaman {index + 1} dari {pages.length} · geser untuk lanjut
              </Text>
            )}
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pad: { padding: spacing.md },
  abs: { position: 'absolute' },

  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, paddingTop: spacing.xs, gap: spacing.sm },
  close: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progress: { flex: 1, flexDirection: 'row', gap: 4 },
  seg: { flex: 1, height: 8, borderRadius: 4 },
  moduleTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm },

  scene: {
    flex: 1,
    minHeight: 230,
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  actors: { position: 'absolute', bottom: 34, left: 0, right: 0, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' },
  actorsFlip: { flexDirection: 'row-reverse' },
  sticker: { marginLeft: -6, marginBottom: 40 },
  stickerFlip: { marginLeft: 0, marginRight: -6 },
  quizBadge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderBottomWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cardWrap: { marginHorizontal: spacing.md + 4, marginTop: -26 },
  card: {
    backgroundColor: 'rgba(255,253,248,0.97)',
    borderRadius: radius.xl,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg + 6,
    borderWidth: 2,
    borderColor: colors.border,
    borderBottomWidth: 5,
  },
  heading: { fontFamily: fonts.heading, fontSize: 15, textAlign: 'center', marginBottom: 6 },
  text: { fontFamily: fonts.body, fontSize: 18, lineHeight: 28, color: colors.text, textAlign: 'center' },
  source: { flexDirection: 'row', alignItems: 'flex-start', marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  sourceText: { fontFamily: fonts.body, fontSize: 12, lineHeight: 16, color: colors.textFaint, marginLeft: 6, flex: 1 },
  arrow: {
    position: 'absolute',
    top: '50%',
    marginTop: -22,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowLeft: { left: -18 },
  arrowRight: { right: -18 },

  footer: { paddingHorizontal: spacing.md + 4, paddingTop: spacing.md, paddingBottom: spacing.sm, minHeight: 76, justifyContent: 'center' },
  pageCount: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.textMuted, textAlign: 'center' },
});
