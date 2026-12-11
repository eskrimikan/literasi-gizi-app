import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Mascot, Sunburst } from '../components/illustrations';
import { KartuPangan } from '../components/PartnerCards';
import { BadgeRewardModal, JeruNotice, useFeedGate } from '../components/JeruGate';
import { Body, Button, Caption, Card, Medal, Screen, SectionHeader, StatTile } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { colors, fonts, palette, radius, spacing, type } from '../theme';
import { BADGE_ICONS, BADGE_NAMES } from '../utils/labels';
import { starsFor } from '../utils/stars';
import { storyFinishedBy } from '../data/stories';

function Stars({ count }) {
  return (
    <View style={styles.stars}>
      {[0, 1, 2].map((i) => (
        <Ionicons
          key={i}
          name="star"
          size={i === 1 ? 52 : 42}
          color={i < count ? '#fff' : 'rgba(29,43,79,0.14)'}
          style={[styles.star, i === 1 && styles.starMid]}
        />
      ))}
    </View>
  );
}

// Hasil kuis: skor, poin (konteks Progres & Pencapaian), lencana baru,
// modul yang terbuka, dan misi harian.
export default function ResultScreen() {
  const { result: raw, playerId, moduleId } = useLocalSearchParams();
  const { session } = useAuth();
  // Kunci unik per kunjungan layar hasil, supaya energi Jeru berkurang tepat sekali per kuis.
  const [quizKey] = useState(() => `${moduleId}-${Date.now()}`);
  const [checkEnergy, feedModal] = useFeedGate(playerId);
  let result = null;
  try {
    result = JSON.parse(raw);
  } catch {
    result = null;
  }

  // Tumpukan layar: ... -> Jalur/Belajar -> Materi -> Hasil. Kembali 2 langkah ke jalur.
  const backToPath = () => router.dismiss(2);
  const retry = () => checkEnergy(() => router.replace({ pathname: '/kuis/[moduleId]', params: { moduleId, playerId } }));
  const hideHeader = <Stack.Screen options={{ headerShown: false }} />;

  if (!result) {
    return (
      <Screen edges={['top', 'bottom']}>
        {hideHeader}
        <Body>Hasil kuis tidak ditemukan.</Body>
        <Button title="Kembali ke peta belajar" onPress={backToPath} style={styles.gap} />
      </Screen>
    );
  }

  const passed = result.passed;
  // Lulus di bab terakhir sebuah cerita: cerita tamat, tawarkan kartu kenangannya.
  const finishedStory = passed ? storyFinishedBy(moduleId) : null;
  const openMemory = () => router.replace({ pathname: '/kenangan/[storyId]', params: { storyId: finishedStory.id, playerId } });
  const stars = passed ? starsFor(result.score) : 0;

  const header = (
    <View style={[styles.hero, { backgroundColor: passed ? palette.sun : palette.jeruSoft }]}>
      <View style={styles.burst} pointerEvents="none">
        <Sunburst size={520} color="#fff" opacity={passed ? 0.28 : 0.5} />
      </View>
      {passed ? <Stars count={stars} /> : null}
      <Mascot size={132} mood={passed ? 'party' : 'think'} />
      <Text style={styles.heroTitle}>{passed ? 'Hore, kamu lulus!' : 'Hampir! Ayo coba lagi'}</Text>
      <Text style={styles.heroText}>
        {result.correct} dari {result.total} jawaban benar.
        {passed ? ' Modul ini selesai.' : ' Baca lagi materinya, lalu ulangi kuis.'}
      </Text>
    </View>
  );

  const footer = (
    <View>
      {!passed ? <Button title="Ulangi kuis" variant="reward" icon="refresh" onPress={retry} /> : null}
      {finishedStory ? <Button title="Lihat kenangan cerita" variant="reward" icon="images" onPress={openMemory} /> : null}
      <Button
        title="Kembali ke peta"
        variant={passed && !finishedStory ? 'primary' : 'secondary'}
        icon="map"
        onPress={backToPath}
        style={(!passed || finishedStory) && styles.gapSm}
      />
    </View>
  );

  return (
    <Screen edges={['bottom']} header={header} footer={footer} topColor={passed ? palette.sun : palette.jeruSoft}>
      {hideHeader}
      {feedModal}
      <BadgeRewardModal playerId={playerId} newBadges={result.newBadges} />
      <View style={styles.stats}>
        <StatTile icon="ribbon" tone={passed ? 'success' : 'mascot'} value={result.score} label="Skor" style={styles.tiltA} />
        <StatTile icon="star" tone="reward" value={`+${result.pointsEarned}`} label="Poin" style={styles.tiltB} />
        <StatTile icon="rocket" tone="primary" value={result.level} label="Level" />
      </View>

      {/* Energi Jeru berkurang setiap selesai kuis; beri makan sekarang atau nanti */}
      <JeruNotice playerId={playerId} quizKey={quizKey} />

      {result.unlockedModuleId ? (
        <Card variant="tinted" tone="success" style={styles.row}>
          <View style={[styles.rowIcon, { backgroundColor: palette.leaf }]}>
            <Ionicons name="lock-open" size={20} color="#fff" />
          </View>
          <Text style={styles.rowText}>Modul berikutnya sudah terbuka di peta belajar!</Text>
        </Card>
      ) : null}

      {result.newBadges && result.newBadges.length > 0 ? (
        <>
          <SectionHeader title="Lencana baru!" ribbon="primary" />
          <View style={styles.badges}>
            {result.newBadges.map((code, i) => (
              <Card key={code} style={styles.badge} tape tilt={i % 2 ? 3 : -3}>
                <Medal icon={BADGE_ICONS[code] || 'ribbon'} tone="reward" size={72} />
                <Text style={styles.badgeName}>{BADGE_NAMES[code] || code}</Text>
              </Card>
            ))}
          </View>
        </>
      ) : null}

      {result.mission ? (
        <>
          <SectionHeader title="Misi hari ini" icon="flag" iconTone="accent" />
          <Card>
            <Caption color={palette.berryDark}>Misi di rumah · +10 poin</Caption>
            <Text style={styles.missionTitle}>{result.mission.title}</Text>
            <Text style={styles.missionText}>{result.mission.description}</Text>
            <Text style={styles.missionNote}>
              {session?.role === 'parent'
                ? 'Centang misi ini di tab Progres setelah anak mengerjakannya.'
                : 'Kerjakan di rumah, lalu minta orang tua mencentangnya.'}
            </Text>
          </Card>
        </>
      ) : null}


      {/* Integrasi: soal bonus dengan data gizi dari CekJajan (lewat aiko-int) */}
      <KartuPangan token={session?.token} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingTop: spacing.xl + 16,
    paddingBottom: spacing.xl + 24,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: 'hidden',
  },
  burst: { position: 'absolute', top: -170, alignSelf: 'center' },
  stars: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: spacing.xs },
  star: { marginHorizontal: 2, textShadowColor: 'rgba(29,43,79,0.25)', textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 0 },
  starMid: { marginBottom: 8 },
  heroTitle: { ...type.h1, fontSize: 30, color: colors.text, marginTop: spacing.sm, textAlign: 'center' },
  heroText: { ...type.body, color: colors.text, textAlign: 'center', marginTop: 4, opacity: 0.85 },
  stats: { flexDirection: 'row', gap: spacing.sm + 2, marginTop: -48 },
  tiltA: { transform: [{ rotate: '-3deg' }] },
  tiltB: { transform: [{ rotate: '2deg' }] },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  rowIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  rowText: { ...type.bodyStrong, fontSize: 15, color: colors.text, marginLeft: spacing.sm + 4, flex: 1 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm + 2 },
  badge: { width: '48%', alignItems: 'center', paddingTop: spacing.lg },
  badgeName: { ...type.h3, color: colors.text, textAlign: 'center', marginTop: spacing.sm },
  missionTitle: { ...type.h2, color: colors.text, marginTop: 4 },
  missionText: { ...type.body, color: colors.text, marginTop: 2 },
  missionNote: { ...type.small, fontSize: 13, color: colors.textMuted, marginTop: spacing.sm },
  gap: { marginTop: spacing.lg },
  gapSm: { marginTop: spacing.sm },
});
