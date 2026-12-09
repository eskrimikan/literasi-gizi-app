import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { PlayerApi } from '../../services/ApiService';
import ProgressView from '../../components/ProgressView';
import { BacaanPendamping } from '../../components/PartnerCards';
import { useAuth } from '../../context/AuthContext';
import { Mascot } from '../../components/illustrations';
import { Button, Chip, EmptyState, ErrorState, HeroHeader, Loading, Screen } from '../../components/ui';
import { spacing } from '../../theme';
import { friendlyError } from '../../utils/labels';

// Laporan progres untuk orang tua: pilih anak, lalu lihat level, misi, dan lencana.
export default function ParentProgressScreen() {
  const { session } = useAuth();
  const [players, setPlayers] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const list = await PlayerApi.list();
      setPlayers(list);
      setSelectedId((current) => (current && list.some((p) => p.id === current) ? current : list[0] ? list[0].id : null));
    } catch (e) {
      setError(friendlyError(e, 'Gagal memuat profil anak.'));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const selected = players ? players.find((p) => p.id === selectedId) : null;

  const selector =
    players && players.length > 1 ? (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.selector} contentContainerStyle={styles.selectorInner}>
        {players.map((player) => (
          <Chip
            key={player.id}
            label={player.display_name}
            selected={player.id === selectedId}
            tone="reward"
            onPress={() => setSelectedId(player.id)}
          />
        ))}
      </ScrollView>
    ) : null;

  const header = (
    <HeroHeader
      eyebrow="Laporan progres"
      title={selected ? selected.display_name : 'Progres anak'}
      subtitle={selected ? `Kelas ${selected.grade} · pantau belajarnya hari ini` : 'Pantau perkembangan belajar anak'}
      art={<Mascot size={92} mood="happy" />}
      overlap
    >
      {selector}
    </HeroHeader>
  );

  if (!players || error || players.length === 0) {
    return (
      <Screen header={header}>
        {!players && !error ? <Loading /> : null}
        {error ? <ErrorState message={error} onRetry={load} /> : null}
        {players && players.length === 0 ? (
          <EmptyState
            title="Belum ada data progres"
            message="Tambahkan profil anak terlebih dahulu."
            action={<Button title="Tambah profil anak" icon="add" onPress={() => router.push('/tambah-anak')} />}
          />
        ) : null}
      </Screen>
    );
  }

  return (
    <ProgressView
      key={selectedId}
      playerId={selectedId}
      canCheckMission
      header={header}
      edges={['top']}
      audience="parent"
      extra={<BacaanPendamping token={session?.token} topic="gizi" />}
    />
  );
}

const styles = StyleSheet.create({
  selector: { marginTop: spacing.md, marginBottom: spacing.lg, marginHorizontal: -spacing.md - 4 },
  selectorInner: { paddingHorizontal: spacing.md + 4 },
});
