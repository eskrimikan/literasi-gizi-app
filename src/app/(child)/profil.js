import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Button, HeroHeader, Screen, StatTile } from '../../components/ui';
import { colors, spacing, type } from '../../theme';
import { confirmAction } from '../../utils/dialog';
import { AvatarGrid, AvatarRing, useAvatar } from '../../components/AvatarPicker';

export default function ChildProfileScreen() {
  const { session, signOut } = useAuth();
  const playerId = session?.player?.id;
  const { avatar, earned, choose } = useAvatar(playerId);
  if (!session?.player) return null;
  const player = session.player;

  const confirmSignOut = () => {
    confirmAction({
      title: 'Keluar',
      message: 'Sudah selesai belajar hari ini?',
      confirmText: 'Keluar',
      cancelText: 'Belum',
      destructive: true,
      onConfirm: signOut,
    });
  };

  const header = (
    <HeroHeader tone="primary" overlap>
      <View style={styles.hero}>
        <AvatarRing index={avatar} />
        <Text style={styles.name}>{player.display_name}</Text>
        <Text style={styles.username}>@{player.username}</Text>
      </View>
    </HeroHeader>
  );

  return (
    <Screen header={header} contentStyle={styles.content}>
      <View style={styles.stats}>
        <StatTile icon="school" tone="reward" value={`Kelas ${player.grade}`} label="Jenjang" style={styles.tiltA} />
        <StatTile icon="time" tone="info" value={`${player.daily_limit_minutes} mnt`} label="Belajar per hari" style={styles.tiltB} />
      </View>

      <View style={styles.section}>
        <AvatarGrid current={avatar} earned={earned} onChoose={choose} />
      </View>

      <Button title="Keluar" variant="secondary" icon="log-out" onPress={confirmSignOut} style={styles.logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 0 },
  hero: { alignItems: 'center', paddingTop: spacing.sm },
  name: { ...type.h1, color: colors.white, marginTop: spacing.sm },
  username: { ...type.smallStrong, color: 'rgba(255,255,255,0.85)' },
  stats: { flexDirection: 'row', gap: spacing.sm + 2, marginTop: -44 },
  tiltA: { transform: [{ rotate: '-2.5deg' }] },
  tiltB: { transform: [{ rotate: '2deg' }] },
  section: { marginTop: spacing.sm },
  logout: { marginTop: spacing.md },
});
