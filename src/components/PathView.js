import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { router, useFocusEffect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LearningApi } from '../services/ApiService';
import { colors, fonts, palette, radius, shadow, spacing, tones, topicTone, type } from '../theme';
import { friendlyError, topicLabel } from '../utils/labels';
import { starsFor } from '../utils/stars';
import { groupStories, storyOfModule } from '../data/stories';
import { BookNode, StoryBanner } from './StoryView';
import { Bush, Flower, Mascot, TopicSticker, Tree, Trophy } from './illustrations';
import { Button, Caption, Card, EmptyState, ErrorState, Layered, Loading, Pill, Screen, SegmentBar } from './ui';

// -----------------------------------------------------------------------------
// Data jalur belajar satu anak (konteks Jalur Belajar & Kuis)
// -----------------------------------------------------------------------------
export function usePath(playerId) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      setData(await LearningApi.path(playerId));
    } catch (e) {
      setError(friendlyError(e, 'Gagal memuat jalur belajar.'));
    }
  }, [playerId]);

  // Muat ulang setiap kali layar tampil lagi (misalnya setelah kuis selesai).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return { data, error, load, refreshing, onRefresh };
}

export const openModule = (moduleId, playerId) =>
  router.push({ pathname: '/modul/[moduleId]', params: { moduleId, playerId } });

// -----------------------------------------------------------------------------
// Kartu "lanjutkan petualangan": modul berikutnya, dengan Jeru mengintip.
// -----------------------------------------------------------------------------
export function QuestCard({ modules, recommendedId, playerId }) {
  const doneCount = modules.filter((m) => m.status === 'selesai').length;
  const next = modules.find((m) => m.id === recommendedId) || modules.find((m) => m.status !== 'terkunci' && m.status !== 'selesai');
  const allDone = doneCount === modules.length && modules.length > 0;
  const story = next && !allDone ? storyOfModule(next.id) : null;

  return (
    <Layered tone="reward" tilt={2.5} style={styles.questWrap}>
      <Card style={styles.quest} padding={spacing.md + 2} tilt={-1}>
        <Caption color={colors.primary}>{allDone ? 'Petualangan selesai' : story ? `Lanjutkan cerita ${story.number}: ${story.title}` : 'Lanjutkan petualangan'}</Caption>
        {allDone || !next ? (
          <View style={styles.questRow}>
            <Trophy size={64} />
            <View style={styles.questInfo}>
              <Text style={styles.questTitle}>Petualangan ini tamat!</Text>
              <Text style={styles.questMeta}>Petualangan baru segera hadir. Sambil menunggu, ulangi modul untuk mengumpulkan 3 bintang.</Text>
            </View>
          </View>
        ) : (
          <View style={styles.questRow}>
            <TopicSticker topic={next.topic} size={68} tilt={-6} />
            <View style={styles.questInfo}>
              <Text style={styles.questTitle} numberOfLines={2}>
                {next.title}
              </Text>
              <Pill label={topicLabel(next.topic)} tone={toneName(next.topic)} style={styles.questPill} />
            </View>
          </View>
        )}
        <View style={styles.questProgress}>
          <SegmentBar total={modules.length} value={doneCount} tone="success" height={10} style={styles.flex} />
          <Text style={styles.questCount}>
            {doneCount}/{modules.length}
          </Text>
        </View>
        {next && !allDone ? (
          <Button
            title={next.status === 'selesai' ? 'Ulangi modul' : 'Main sekarang'}
            variant="reward"
            iconRight="arrow-forward"
            onPress={() => openModule(next.id, playerId)}
            style={styles.questButton}
          />
        ) : null}
      </Card>
      <View style={styles.questPeek} pointerEvents="none">
        <Mascot size={96} mood={allDone ? 'party' : 'happy'} peek />
      </View>
    </Layered>
  );
}

const TONE_NAME = new Map(Object.entries(tones).map(([k, v]) => [v, k]));
const toneName = (topic) => TONE_NAME.get(topicTone(topic)) || 'reward';

// -----------------------------------------------------------------------------
// Peta: jalan berkelok dengan simpul modul.
// -----------------------------------------------------------------------------
const STEP = 176;
const TOP = 70;
const NODE = 88;
const LANES = [0.5, 0.75, 0.5, 0.25];

function PulseRing({ color }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: 1400, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [v]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.pulse,
        { borderColor: color, opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }) },
        { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }] },
      ]}
    />
  );
}

function NodeStars({ count }) {
  return (
    <View style={styles.nodeStars} pointerEvents="none">
      {[0, 1, 2].map((i) => (
        <Ionicons
          key={i}
          name="star"
          size={i === 1 ? 24 : 20}
          color={i < count ? palette.jeru : 'rgba(29,43,79,0.18)'}
          style={i === 1 ? styles.nodeStarMid : null}
        />
      ))}
    </View>
  );
}

function ModuleNode({ module, x, y, recommended, onPress, side }) {
  const locked = module.status === 'terkunci';
  const done = module.status === 'selesai';
  const current = recommended && !locked;
  const t = locked ? tones.locked : done ? tones.success : current ? tones.reward : topicTone(module.topic);

  return (
    <View style={[styles.nodeWrap, { left: x - 85, top: y - NODE / 2 }]}>
      {current ? (
        <View style={[styles.jeru, side === 'left' ? { left: -6 } : { right: -6 }]} pointerEvents="none">
          <Mascot size={54} mood="wave" />
        </View>
      ) : null}
      <Pressable
        onPress={onPress}
        disabled={locked}
        accessibilityRole="button"
        accessibilityLabel={`${module.title}, ${locked ? 'terkunci' : done ? `selesai, ${starsFor(module.best_score)} bintang` : 'siap dipelajari'}`}
        style={({ pressed }) => [styles.nodeTouch, pressed && !locked && { transform: [{ translateY: 3 }] }]}
      >
        {({ pressed }) => (
          <>
            {current ? <PulseRing color={t.main} /> : null}
            {done ? <NodeStars count={starsFor(module.best_score)} /> : null}
            <View
              style={[
                styles.node,
                { backgroundColor: t.main, borderBottomColor: t.dark, borderBottomWidth: pressed && !locked ? 3 : 7 },
              ]}
            >
              <View style={styles.nodeInner}>
                <TopicSticker topic={module.topic} size={56} locked={locked} />
              </View>
            </View>
            <View style={[styles.status, { backgroundColor: locked ? palette.lockedDark : done ? palette.leafDark : palette.blue }]}>
              <Ionicons name={done ? 'checkmark' : locked ? 'lock-closed' : 'play'} size={14} color="#fff" />
            </View>
          </>
        )}
      </Pressable>
      <View style={[styles.label, locked && styles.labelLocked]}>
        <Text style={[styles.labelTitle, locked && { color: colors.textMuted }]} numberOfLines={2}>
          {module.title}
        </Text>
        <Text
          style={[
            styles.labelMeta,
            { color: current ? palette.blue : locked ? colors.textFaint : done ? palette.leafDark : topicTone(module.topic).dark },
          ]}
        >
          {current && !done ? 'Ayo mulai di sini!' : locked ? 'Terkunci' : done ? `Selesai · skor ${module.best_score}` : topicLabel(module.topic)}
        </Text>
      </View>
    </View>
  );
}

const DECOR = [
  (k) => <Tree key={k} size={38} />,
  (k) => <Bush key={k} size={54} />,
  (k) => <Flower key={k} size={18} />,
  (k) => <Tree key={k} size={30} />,
];

const BANNER_H = 78;
const BOOK_STEP = 150;

// Peta belajar dibagi per cerita. Setiap cerita diawali papan judul dan sebuah
// buku sebagai pembatas, lalu bab-babnya (modul) di jalan yang sama.
// Cerita yang belum ada isinya tampil sebagai "Segera hadir" di ujung peta.
export function PathMap({ modules, recommendedId, playerId }) {
  const [width, setWidth] = useState(350);
  const stories = groupStories(modules);

  const banners = [];
  const books = [];
  const nodes = [];
  let y = 18;
  stories.forEach((story) => {
    banners.push({ story, y });
    y += BANNER_H + 34 + NODE / 2;
    books.push({ story, x: width * 0.5, y });
    y += BOOK_STEP;
    story.items.forEach((module, i) => {
      nodes.push({ module, x: width * LANES[(i + 1) % LANES.length], y });
      y += STEP;
    });
    y += story.items.length ? -STEP + NODE / 2 + 84 : 30;
  });
  const height = y + 20;

  // Jalan melewati semua buku dan bab secara berurutan.
  const stops = [];
  stories.forEach((story) => {
    const book = books.find((b) => b.story.id === story.id);
    stops.push(book);
    nodes.filter((n) => story.items.includes(n.module)).forEach((n) => stops.push(n));
  });
  let d = '';
  stops.forEach((p, i) => {
    if (i === 0) {
      d = `M${p.x} ${p.y}`;
      return;
    }
    const prev = stops[i - 1];
    const gap = p.y - prev.y;
    d += ` C${prev.x} ${prev.y + gap * 0.55} ${p.x} ${p.y - gap * 0.55} ${p.x} ${p.y}`;
  });

  return (
    <View style={[styles.map, { height }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Path d={d} stroke={palette.roadEdge} strokeWidth={38} fill="none" strokeLinecap="round" />
        <Path d={d} stroke={palette.road} strokeWidth={30} fill="none" strokeLinecap="round" />
        <Path d={d} stroke={palette.roadEdge} strokeWidth={3} fill="none" strokeDasharray="10 14" strokeLinecap="round" />
      </Svg>

      {nodes.map((p, i) => {
        const left = p.x < width * 0.5;
        const right = p.x > width * 0.5;
        const dx = left ? width * 0.78 : right ? width * 0.1 : i % 2 ? width * 0.08 : width * 0.8;
        return (
          <View key={`decor-${i}`} style={[styles.decor, { left: dx, top: p.y - 30 }]} pointerEvents="none">
            {DECOR[i % DECOR.length](i)}
          </View>
        );
      })}

      {banners.map(({ story, y: top }) => (
        <StoryBanner key={`banner-${story.id}`} story={story} top={top} />
      ))}

      {books.map(({ story, x, y: by }) => {
        const first = story.items.find((m) => m.status !== 'terkunci');
        return (
          <BookNode
            key={`book-${story.id}`}
            story={story}
            x={x}
            y={by}
            onPress={first ? () => openModule(first.id, playerId) : undefined}
          />
        );
      })}

      {nodes.map(({ module, x, y: ny }) => (
        <ModuleNode
          key={module.id}
          module={module}
          x={x}
          y={ny}
          side={x >= width * 0.5 ? 'left' : 'right'}
          recommended={recommendedId === module.id}
          onPress={() => openModule(module.id, playerId)}
        />
      ))}
    </View>
  );
}

// -----------------------------------------------------------------------------
// Layar jalur lengkap (dipakai orang tua dari tab Anak).
// -----------------------------------------------------------------------------
export default function PathView({ playerId, header, edges = [] }) {
  const { data, error, load, refreshing, onRefresh } = usePath(playerId);
  const modules = data ? data.modules : [];

  return (
    <Screen edges={edges} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      {header}
      {!data && !error ? <Loading label="Menyiapkan peta belajar..." /> : null}
      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {data && modules.length === 0 ? <EmptyState title="Belum ada modul" message="Belum ada modul untuk jenjang kelas ini." /> : null}
      {data && modules.length > 0 ? <PathMap modules={modules} recommendedId={data.recommended_next} playerId={playerId} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  questWrap: { marginTop: 64 },
  questPeek: { position: 'absolute', right: 22, top: -63, zIndex: 2 },
  quest: { zIndex: 1, marginBottom: 0 },
  questRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  questInfo: { flex: 1, marginLeft: spacing.md },
  questTitle: { ...type.h2, color: colors.text },
  questMeta: { ...type.small, color: colors.textMuted, marginTop: 2 },
  questPill: { marginTop: 6 },
  questProgress: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  questCount: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.textMuted, marginLeft: spacing.sm },
  questButton: { marginTop: spacing.md },

  map: {
    marginTop: spacing.md,
    backgroundColor: palette.meadow,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  decor: { position: 'absolute' },
  nodeWrap: { position: 'absolute', width: 170, alignItems: 'center' },
  nodeStars: { position: 'absolute', top: -22, flexDirection: 'row', alignItems: 'flex-end', zIndex: 2 },
  nodeStarMid: { marginHorizontal: -1, marginBottom: 4 },
  soon: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.85)',
  },
  endButton: { marginTop: 8 },
  soonText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.textMuted, marginLeft: 4 },
  nodeTouch: { width: NODE, height: NODE + 4, alignItems: 'center' },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeInner: {
    width: NODE - 16,
    height: NODE - 16,
    borderRadius: (NODE - 16) / 2,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulse: {
    position: 'absolute',
    top: 0,
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    borderWidth: 6,
  },
  status: {
    position: 'absolute',
    right: -2,
    top: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: 6,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    maxWidth: 170,
    ...shadow.sm,
  },
  labelLocked: { backgroundColor: 'rgba(255,255,255,0.75)' },
  labelTitle: { fontFamily: fonts.heading, fontSize: 14, lineHeight: 18, color: colors.text, textAlign: 'center' },
  labelMeta: { fontFamily: fonts.bodyBold, fontSize: 11, marginTop: 1, textAlign: 'center' },
  jeru: { position: 'absolute', top: 14, zIndex: 3 },
  finish: { position: 'absolute', width: 200, alignItems: 'center' },
  finishBadge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 6,
    borderBottomColor: colors.borderStrong,
  },
  finishBadgeDone: { backgroundColor: palette.sunSoft, borderBottomColor: palette.sunDark },
  finishText: { fontFamily: fonts.heading, fontSize: 14, color: colors.textMuted, marginTop: 6 },
});
