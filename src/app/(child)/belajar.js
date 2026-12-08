import { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ProgressApi } from '../../services/ApiService';
import { PathMap, QuestCard, usePath } from '../../components/PathView';
import { KidAvatar } from '../../components/illustrations';
import { EmptyState, ErrorState, HeroHeader, Loading, Screen, SectionHeader, StatTile } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing } from '../../theme';

// Beranda anak: sapaan, ringkasan poin, petualangan berikutnya, dan peta belajar.
export default function ChildLearnScreen() {
  const { session } = useAuth();
  const player = session?.player;
  const { data, error, load, refreshing, onRefresh } = usePath(player?.id);
  const [stats, setStats] = useState(null);

  useFocusEffect(
    useCallback(() => {
      if (!player) return;
      Promise.all([ProgressApi.progress(player.id), ProgressApi.badges(player.id)])
        .then(([progress, badges]) => setStats({ progress, earned: badges.filter((b) => b.earned).length, total: badges.length }))
        .catch(() => setStats(null));
    }, [player])
  );

  if (!player) return null;
  const modules = data ? data.modules : [];

  const header = (
    <HeroHeader
      eyebrow={`Kelas ${player.grade}`}
      title={`Hai, ${player.display_name}!`}
      subtitle="Siap jadi jagoan gizi hari ini?"
      right={
        <View style={styles.avatar}>
          <KidAvatar name={player.display_name} size={52} />
        </View>
      }
      overlap
    />
  );

  return (
    <Screen header={header} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <View style={styles.stats}>
        <StatTile icon="star" tone="reward" value={stats ? stats.progress.points : '-'} label="Poin" style={styles.tiltA} />
        <StatTile icon="rocket" tone="primary" value={stats ? stats.progress.level : '-'} label="Level" />
        <StatTile icon="trophy" tone="accent" value={stats ? `${stats.earned}/${stats.total}` : '-'} label="Lencana" style={styles.tiltB} />
      </View>

      {!data && !error ? <Loading label="Menyiapkan peta belajar..." /> : null}
      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {data && modules.length === 0 ? <EmptyState title="Belum ada modul" message="Belum ada modul untuk jenjang kelasmu." /> : null}

      {data && modules.length > 0 ? (
        <>
          <QuestCard modules={modules} recommendedId={data.recommended_next} playerId={player.id} />
          <SectionHeader title="Peta belajarku" ribbon="primary" />
          <PathMap modules={modules} recommendedId={data.recommended_next} playerId={player.id} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatar: { backgroundColor: colors.white, borderRadius: 32, padding: 4 },
  stats: { flexDirection: 'row', gap: spacing.sm + 2, marginTop: -52 },
  tiltA: { transform: [{ rotate: '-3deg' }] },
  tiltB: { transform: [{ rotate: '2.5deg' }] },
});
