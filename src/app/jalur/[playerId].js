import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { PlayerApi } from '../../services/ApiService';
import PathView from '../../components/PathView';
import { KidAvatar } from '../../components/illustrations';
import { Button, Card, Pill } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { colors, palette, spacing, type } from '../../theme';
import { confirmAction, notify } from '../../utils/dialog';
import { friendlyError } from '../../utils/labels';

// Jalur belajar satu anak, dibuka orang tua dari tab Anak.
export default function PlayerPathScreen() {
  const { playerId } = useLocalSearchParams();
  const { session } = useAuth();
  const [player, setPlayer] = useState(null);

  useEffect(() => {
    PlayerApi.get(playerId).then(setPlayer).catch(() => setPlayer(null));
  }, [playerId]);

  const confirmDelete = () => {
    confirmAction({
      title: 'Hapus profil anak',
      message: `Profil ${player ? player.display_name : 'anak'} beserta seluruh progres belajarnya akan dihapus permanen.`,
      confirmText: 'Hapus',
      destructive: true,
      onConfirm: async () => {
        try {
          await PlayerApi.remove(playerId);
          router.back();
        } catch (e) {
          notify('Gagal', friendlyError(e));
        }
      },
    });
  };

  const header = player ? (
    <Card style={styles.header} padding={spacing.md}>
      <View style={styles.row}>
        <View style={styles.avatarRing}>
          <KidAvatar name={player.display_name} size={56} />
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{player.display_name}</Text>
          <View style={styles.pills}>
            <Pill label={`Kelas ${player.grade}`} tone="primary" icon="school" />
            <Pill label={`${player.daily_limit_minutes} menit/hari`} tone="info" icon="time" />
          </View>
        </View>
      </View>
      {session?.role === 'parent' ? (
        <Button title="Hapus profil" variant="dangerGhost" size="sm" icon="trash-outline" block={false} onPress={confirmDelete} style={styles.delete} />
      ) : null}
    </Card>
  ) : null;

  return (
    <>
      <Stack.Screen options={{ title: player ? `Peta ${player.display_name}` : 'Jalur Belajar' }} />
      <PathView playerId={playerId} header={header} />
    </>
  );
}

const styles = StyleSheet.create({
  header: {},
  row: { flexDirection: 'row', alignItems: 'center' },
  avatarRing: { backgroundColor: palette.blueSoft, borderRadius: 36, padding: 4 },
  info: { flex: 1, marginLeft: spacing.md },
  name: { ...type.h2, color: colors.text },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  delete: { alignSelf: 'flex-end', marginTop: spacing.xs, paddingHorizontal: 0 },
});
