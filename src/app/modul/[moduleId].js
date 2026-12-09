import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ContentApi } from '../../services/ApiService';
import { Mascot, Sparkle, TopicSticker } from '../../components/illustrations';
import { Button, Caption, Card, ErrorState, Layered, Loading, Pill, Screen, SpeechBubble } from '../../components/ui';
import { colors, fonts, radius, spacing, topicTone, type } from '../../theme';
import { friendlyError, topicLabel } from '../../utils/labels';
import { useFeedGate } from '../../components/JeruGate';

const TOPIC_TONE_NAME = {
  jajanan: 'reward',
  'sayur-buah': 'success',
  protein: 'mascot',
  'air-putih': 'info',
  'minuman-manis': 'accent',
  'label-gizi': 'primary',
};

// Mengubah teks materi (markdown sederhana dari backend) menjadi blok teks.
// Judul pertama dilewati karena sudah tampil di bagian atas.
function renderContent(markdown, accent) {
  if (!markdown) return null;
  return markdown
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block && !block.startsWith('# '))
    .map((block, index) =>
      block.startsWith('#') ? (
        <View key={index} style={styles.contentHeadRow}>
          <View style={[styles.contentBullet, { backgroundColor: accent }]} />
          <Text style={styles.contentHeading}>{block.replace(/^#+\s*/, '')}</Text>
        </View>
      ) : (
        <Text key={index} style={styles.contentText}>
          {block.replace(/\n/g, ' ')}
        </Text>
      )
    );
}

// Materi satu modul (konteks Kurasi Konten), dibaca sebelum kuis.
export default function ModuleScreen() {
  const { moduleId, playerId } = useLocalSearchParams();
  const [module, setModule] = useState(null);
  const [error, setError] = useState(null);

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

  if (!module && !error) return <Loading label="Membuka materi..." />;

  const tone = topicTone(module ? module.topic : 'jajanan');
  const startQuiz = () =>
    checkEnergy(() => router.push({ pathname: '/kuis/[moduleId]', params: { moduleId, playerId } }));

  return (
    <Screen
      edges={['bottom']}
      padded={false}
      footer={module ? <Button title="Mulai kuis" variant="reward" size="lg" iconRight="arrow-forward" onPress={startQuiz} /> : null}
    >
      {feedModal}
      <Stack.Screen options={{ title: 'Materi', headerStyle: { backgroundColor: module ? tone.soft : colors.background } }} />
      {error ? (
        <View style={styles.pad}>
          <ErrorState message={error} onRetry={load} />
        </View>
      ) : null}
      {module ? (
        <>
          <View style={[styles.cover, { backgroundColor: tone.soft }]}>
            <View style={[styles.spark, { top: 18, left: 34 }]}>
              <Sparkle size={18} color={tone.main} />
            </View>
            <View style={[styles.spark, { top: 70, right: 40 }]}>
              <Sparkle size={12} color={tone.main} />
            </View>
            <TopicSticker topic={module.topic} size={124} tilt={-5} />
            <Pill label={topicLabel(module.topic)} tone={TOPIC_TONE_NAME[module.topic] || 'reward'} solid style={styles.pill} />
            <Text style={styles.title}>{module.title}</Text>
            <Text style={styles.summary}>{module.summary}</Text>
          </View>

          <View style={styles.pad}>
            <Layered tone={TOPIC_TONE_NAME[module.topic] || 'reward'} tilt={2.5} style={styles.paperLayer}>
            <Card tape padding={spacing.lg} style={styles.paper}>
              <View style={styles.readRow}>
                <Ionicons name="book" size={18} color={tone.dark} />
                <Caption color={tone.dark} style={styles.readLabel}>
                  Yuk baca dulu
                </Caption>
              </View>
              {renderContent(module.content_md, tone.main)}
              {module.source_ref ? (
                <View style={styles.source}>
                  <Ionicons name="library-outline" size={14} color={colors.textFaint} />
                  <Text style={styles.sourceText}>Sumber: {module.source_ref}</Text>
                </View>
              ) : null}
            </Card>
            </Layered>

            <View style={styles.tipRow}>
              <Mascot size={78} mood="happy" />
              <SpeechBubble style={styles.tip}>
                Soal kuis menyesuaikan jawabanmu. Kalau salah, aku jelaskan. Lulus kuis membuka modul berikutnya!
              </SpeechBubble>
            </View>
          </View>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: spacing.md + 4, paddingBottom: spacing.lg },
  cover: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl + 8,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  spark: { position: 'absolute' },
  pill: { alignSelf: 'center', marginTop: spacing.md },
  title: { ...type.h1, color: colors.text, textAlign: 'center', marginTop: spacing.sm },
  summary: { ...type.body, color: colors.textMuted, textAlign: 'center', marginTop: 4 },
  paperLayer: { marginTop: -spacing.lg },
  paper: { marginBottom: 0 },
  readRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm + 2 },
  readLabel: { marginLeft: 6 },
  contentHeadRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, marginTop: spacing.xs },
  contentBullet: { width: 10, height: 10, borderRadius: 3, marginRight: spacing.sm, transform: [{ rotate: '45deg' }] },
  contentHeading: { fontFamily: fonts.heading, fontSize: 19, color: colors.text, flex: 1 },
  contentText: { fontFamily: fonts.body, fontSize: 18, lineHeight: 29, color: colors.text, marginBottom: spacing.sm + 2 },
  source: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  sourceText: { ...type.small, fontSize: 12, color: colors.textFaint, marginLeft: 6, flex: 1 },
  tipRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  tip: { flex: 1, marginLeft: spacing.sm },
});
