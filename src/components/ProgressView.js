import { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ProgressApi } from '../services/ApiService';
import { colors, fonts, palette, radius, spacing, type } from '../theme';
import { notify } from '../utils/dialog';
import { BADGE_ICONS, friendlyError, topicLabel } from '../utils/labels';
import { TopicSticker } from './illustrations';
import { Button, Caption, Card, ErrorState, Layered, LevelBar, Loading, Medal, Pill, ProgressBar, Screen, SectionHeader } from './ui';

const BADGE_TONES = {
  first_quiz: 'info',
  perfect_score: 'reward',
  streak_3: 'mascot',
  water_hero: 'info',
  sugar_detective: 'accent',
  veggie_star: 'success',
  level_5: 'primary',
  all_modules: 'reward',
};

// Progres satu anak (konteks Progres & Pencapaian): level, misi harian,
// penguasaan per topik, dan koleksi lencana. canCheckMission hanya untuk orang tua.
export default function ProgressView({ playerId, canCheckMission, header, edges = [], audience = 'child', extra }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [checkingId, setCheckingId] = useState(null);
  const isParent = audience === 'parent';

  const load = useCallback(async () => {
    if (!playerId) return;
    try {
      setError(null);
      const [progress, badges, missions] = await Promise.all([
        ProgressApi.progress(playerId),
        ProgressApi.badges(playerId),
        ProgressApi.missions(playerId),
      ]);
      setData({ progress, badges, missions });
    } catch (e) {
      setError(friendlyError(e, 'Gagal memuat progres.'));
    }
  }, [playerId]);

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

  const checkMission = async (mission) => {
    setCheckingId(mission.id);
    try {
      const res = await ProgressApi.checkMission(mission.id);
      notify('Misi dicentang', `Anak mendapat ${res.pointsEarned} poin tambahan.`);
      await load();
    } catch (e) {
      notify('Gagal', friendlyError(e));
    } finally {
      setCheckingId(null);
    }
  };

  const screenProps = { edges, header, refreshControl: <RefreshControl refreshing={refreshing} onRefresh={onRefresh} /> };

  if (!data || error) {
    return (
      <Screen {...screenProps}>
        {error ? <ErrorState message={error} onRetry={load} /> : <Loading label="Menghitung poin..." />}
      </Screen>
    );
  }

  const { progress, badges, missions } = data;
  const levelStart = (progress.level - 1) * 100;
  const earnedCount = badges.filter((b) => b.earned).length;
  const sortedBadges = [...badges].sort((a, b) => Number(Boolean(b.earned)) - Number(Boolean(a.earned)));

  return (
    <Screen {...screenProps} contentStyle={styles.content}>
      {/* Level dan poin */}
      <Layered tone="primary" tilt={-2.5} style={styles.levelLayer}>
      <Card style={styles.levelCard} padding={spacing.md + 2} tilt={0.8}>
        <View style={styles.levelTop}>
          <View style={styles.flex}>
            <Caption color={colors.primary}>{isParent ? 'Level anak' : 'Level kamu'}</Caption>
            <Text style={styles.levelTitle}>Level {progress.level}</Text>
          </View>
          <View style={styles.pointBox}>
            <Ionicons name="star" size={18} color={palette.sunDark} />
            <Text style={styles.pointText}>{progress.points}</Text>
          </View>
        </View>
        <LevelBar
          level={progress.level}
          value={progress.points - levelStart}
          max={progress.nextLevelAt - levelStart}
          tone="success"
          style={styles.levelBar}
        />
        <View style={styles.levelFoot}>
          <Text style={styles.levelHint}>
            {progress.nextLevelAt - progress.points} poin lagi menuju level {progress.level + 1}
          </Text>
          <Pill label={`${progress.completedModules} modul selesai`} tone="primary" icon="checkmark-done" />
        </View>
      </Card>
      </Layered>

      {/* Misi harian */}
      <SectionHeader title="Misi hari ini" icon="flag" iconTone="accent" ribbon={isParent ? undefined : 'accent'} />
      {missions.length === 0 ? (
        <Card variant="flat">
          <Text style={styles.muted}>
            {isParent
              ? 'Belum ada misi. Misi muncul setelah anak lulus satu kuis hari ini.'
              : 'Belum ada misi. Lulus satu kuis hari ini untuk membuka misi.'}
          </Text>
        </Card>
      ) : (
        missions.map((mission, i) => {
          const checked = mission.status === 'checked';
          return (
            <Card key={mission.id} variant={checked ? 'tinted' : 'raised'} tone={checked ? 'success' : undefined} tilt={i % 2 ? 0.8 : -0.8}>
              <View style={styles.missionRow}>
                <View style={[styles.missionCheck, checked && styles.missionCheckOn]}>
                  {checked ? <Ionicons name="checkmark" size={20} color="#fff" /> : <Ionicons name="flag" size={18} color={palette.berryDark} />}
                </View>
                <View style={styles.flex}>
                  <Text style={styles.missionTitle}>{mission.title}</Text>
                  <Text style={styles.missionDesc}>{mission.description}</Text>
                </View>
                <View style={styles.missionPoints}>
                  <Text style={styles.missionPointsText}>+10</Text>
                </View>
              </View>
              {checked ? (
                <Text style={styles.missionNote}>Misi selesai dan sudah dicentang orang tua.</Text>
              ) : canCheckMission ? (
                <Button
                  title="Centang misi selesai"
                  variant="success"
                  size="sm"
                  icon="checkmark"
                  loading={checkingId === mission.id}
                  onPress={() => checkMission(mission)}
                  style={styles.missionButton}
                />
              ) : (
                <Text style={styles.missionNoteMuted}>Sudah dikerjakan? Minta orang tua mencentangnya.</Text>
              )}
            </Card>
          );
        })
      )}

      {/* Penguasaan topik */}
      <SectionHeader title="Penguasaan topik" icon="bulb" iconTone="reward" ribbon={isParent ? undefined : 'reward'} />
      {progress.mastery.length === 0 ? (
        <Card variant="flat">
          <Text style={styles.muted}>Penguasaan topik muncul setelah menyelesaikan kuis.</Text>
        </Card>
      ) : (
        <Card>
          {progress.mastery.map((item, i) => (
            <View key={item.topic} style={[styles.masteryItem, i === progress.mastery.length - 1 && styles.last]}>
              <TopicSticker topic={item.topic} size={44} />
              <View style={styles.masteryBody}>
                <View style={styles.masteryHead}>
                  <Text style={styles.masteryTopic}>{topicLabel(item.topic)}</Text>
                  <Text style={[styles.masteryScore, { color: item.score >= 60 ? palette.leafDark : palette.jeruDark }]}>
                    {Math.round(item.score)}%
                  </Text>
                </View>
                <ProgressBar value={item.score} tone={item.score >= 60 ? 'success' : 'mascot'} height={10} />
              </View>
            </View>
          ))}
        </Card>
      )}

      {/* Konten tambahan dari layar pemanggil, misalnya bacaan dari mitra */}
      {extra}

      {/* Lencana */}
      <SectionHeader title={`Koleksi lencana ${earnedCount}/${badges.length}`} icon="trophy" iconTone="primary" ribbon={isParent ? undefined : 'primary'} />
      <View style={styles.badgeGrid}>
        {sortedBadges.map((badge, i) => {
          const earned = Boolean(badge.earned);
          const tilt = [-2.5, 2, 0, -1.5, 3, 0, 2, -2][i % 8];
          return (
            <View key={badge.id} style={[styles.badge, !earned && styles.badgeLocked, { transform: [{ rotate: `${tilt}deg` }] }]}>
              <Medal icon={BADGE_ICONS[badge.code] || 'ribbon'} tone={BADGE_TONES[badge.code] || 'reward'} earned={earned} size={64} />
              <Text style={[styles.badgeName, !earned && { color: colors.textMuted }]} numberOfLines={2}>
                {badge.name}
              </Text>
              <Text style={styles.badgeDesc} numberOfLines={3}>
                {badge.description}
              </Text>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingTop: 0 },
  muted: { ...type.small, color: colors.textMuted },
  levelLayer: { marginTop: -44 },
  levelCard: { marginBottom: 0 },
  levelTop: { flexDirection: 'row', alignItems: 'center' },
  levelTitle: { ...type.h1, color: colors.text },
  pointBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.sunSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pointText: { fontFamily: fonts.display, fontSize: 18, color: colors.text, marginLeft: 4 },
  levelBar: { marginTop: spacing.md },
  levelFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm + 2, gap: spacing.sm },
  levelHint: { ...type.small, fontSize: 13, color: colors.textMuted, flex: 1 },

  missionRow: { flexDirection: 'row', alignItems: 'center' },
  missionCheck: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: palette.berry,
    backgroundColor: palette.berrySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 4,
  },
  missionCheckOn: { backgroundColor: palette.leaf, borderColor: palette.leaf },
  missionTitle: { ...type.h3, color: colors.text },
  missionDesc: { ...type.small, fontSize: 13, color: colors.textMuted, marginTop: 1 },
  missionPoints: { backgroundColor: palette.sunSoft, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 4, marginLeft: spacing.sm },
  missionPointsText: { fontFamily: fonts.display, fontSize: 15, color: palette.sunDark },
  missionButton: { marginTop: spacing.md },
  missionNote: { ...type.small, fontSize: 13, color: palette.leafDark, marginTop: spacing.sm },
  missionNoteMuted: { ...type.small, fontSize: 13, color: colors.textMuted, marginTop: spacing.sm },

  masteryItem: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  last: { marginBottom: 0 },
  masteryBody: { flex: 1, marginLeft: spacing.sm + 4 },
  masteryHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  masteryTopic: { ...type.h3, fontSize: 15, color: colors.text },
  masteryScore: { fontFamily: fonts.display, fontSize: 15 },

  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  badge: {
    width: '48.5%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm + 2,
    alignItems: 'center',
  },
  badgeLocked: { backgroundColor: colors.surfaceWarm, borderStyle: 'dashed', borderColor: colors.borderStrong },
  badgeName: { ...type.h3, fontSize: 15, color: colors.text, textAlign: 'center', marginTop: spacing.sm },
  badgeDesc: { ...type.small, fontSize: 12, lineHeight: 16, color: colors.textMuted, textAlign: 'center', marginTop: 2 },
});
