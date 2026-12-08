import { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { PlayerApi } from '../../services/ApiService';
import { KidAvatar, Mascot } from '../../components/illustrations';
import { Card, EmptyState, ErrorState, HeroHeader, IconBadge, Loading, Pill, Screen, SectionHeader } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { colors, palette, radius, spacing, type } from '../../theme';
import { friendlyError } from '../../utils/labels';

// Daftar profil anak milik orang tua yang sedang login.
export default function ChildrenScreen() {
  const { session } = useAuth();
  const [players, setPlayers] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      setPlayers(await PlayerApi.list());
    } catch (e) {
      setError(friendlyError(e, 'Gagal memuat profil anak.'));
    }
  }, []);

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

  const header = (
    <HeroHeader
      eyebrow="Mode orang tua"
      title="Halo, Ayah Bunda!"
      subtitle={session?.user?.email}
      art={<Mascot size={100} mood="wave" />}
      overlap
    />
  );

  return (
    <Screen header={header} contentStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <Card style={styles.summary} padding={spacing.md}>
        <IconBadge icon="people" tone="primary" size={44} />
        <View style={styles.summaryText}>
          <Text style={styles.summaryValue}>{players ? players.length : '-'} profil anak</Text>
          <Text style={styles.summaryLabel}>Ketuk profil untuk membuka peta belajarnya.</Text>
        </View>
      </Card>

      <SectionHeader title="Anak-anakku" />
      {!players && !error ? <Loading label="Memuat profil anak..." /> : null}
      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {players && players.length === 0 ? (
        <EmptyState title="Belum ada profil anak" message="Buat profil anak dulu supaya ia bisa mulai belajar gizi seimbang." />
      ) : null}

      {players
        ? players.map((player) => (
            <Card
              key={player.id}
              style={styles.child}
              tilt={players.indexOf(player) % 3 === 1 ? 0.8 : 0}
              onPress={() => router.push({ pathname: '/jalur/[playerId]', params: { playerId: player.id } })}
            >
              <View style={styles.avatarRing}>
                <KidAvatar name={player.display_name} size={60} />
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{player.display_name}</Text>
                <Text style={styles.username}>@{player.username}</Text>
                <View style={styles.pills}>
                  <Pill label={`Kelas ${player.grade}`} tone="primary" icon="school" />
                  <Pill label={`${player.daily_limit_minutes} menit/hari`} tone="info" icon="time" />
                </View>
              </View>
              <View style={styles.arrow}>
                <Ionicons name="chevron-forward" size={20} color="#fff" />
              </View>
            </Card>
          ))
        : null}

      {players ? (
        <Card variant="outline" onPress={() => router.push('/tambah-anak')} style={styles.add} tilt={-0.8}>
          <View style={styles.addIcon}>
            <Ionicons name="add" size={26} color={palette.blue} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.addTitle}>Tambah profil anak</Text>
            <Text style={styles.addSub}>Buat nama pengguna dan PIN untuk anak.</Text>
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingTop: 0 },
  summary: { flexDirection: 'row', alignItems: 'center', marginTop: -44 },
  summaryText: { flex: 1, marginLeft: spacing.sm + 4 },
  summaryValue: { ...type.h3, color: colors.text },
  summaryLabel: { ...type.small, fontSize: 13, color: colors.textMuted },
  child: { flexDirection: 'row', alignItems: 'center' },
  avatarRing: { backgroundColor: palette.blueSoft, borderRadius: 40, padding: 4 },
  info: { flex: 1, marginLeft: spacing.md },
  name: { ...type.h2, fontSize: 20, color: colors.text },
  username: { ...type.small, fontSize: 13, color: colors.textMuted },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.blue,
    borderBottomWidth: 3,
    borderBottomColor: palette.blueDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  add: { flexDirection: 'row', alignItems: 'center' },
  addIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: palette.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 4,
  },
  addTitle: { ...type.h3, color: colors.text },
  addSub: { ...type.small, fontSize: 13, color: colors.textMuted },
});
