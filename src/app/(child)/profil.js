import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { KidAvatar, Mascot } from '../../components/illustrations';
import { Button, Card, HeroHeader, Screen, SpeechBubble, StatTile } from '../../components/ui';
import { colors, palette, spacing, type } from '../../theme';
import { confirmAction } from '../../utils/dialog';

export default function ChildProfileScreen() {
  const { session, signOut } = useAuth();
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
        <View style={styles.avatarRing}>
          <KidAvatar name={player.display_name} size={104} />
        </View>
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

      <Card variant="flat" style={styles.tipCard} tilt={-1}>
        <View style={styles.tipRow}>
          <Mascot size={72} mood="happy" />
          <SpeechBubble style={styles.tip}>
            <Text style={styles.tipText}>Waktu belajarmu diatur orang tua, supaya kamu tetap punya waktu bermain dan istirahat.</Text>
          </SpeechBubble>
        </View>
      </Card>

      <Button title="Keluar" variant="secondary" icon="log-out" onPress={confirmSignOut} style={styles.logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 0 },
  hero: { alignItems: 'center', paddingTop: spacing.sm },
  avatarRing: { backgroundColor: colors.white, borderRadius: 64, padding: 6, borderBottomWidth: 5, borderBottomColor: palette.blueMist },
  name: { ...type.h1, color: colors.white, marginTop: spacing.sm },
  username: { ...type.smallStrong, color: 'rgba(255,255,255,0.85)' },
  stats: { flexDirection: 'row', gap: spacing.sm + 2, marginTop: -44 },
  tiltA: { transform: [{ rotate: '-2.5deg' }] },
  tiltB: { transform: [{ rotate: '2deg' }] },
  tipCard: { marginTop: spacing.md },
  tipRow: { flexDirection: 'row', alignItems: 'center' },
  tip: { flex: 1, marginLeft: spacing.sm },
  tipText: { ...type.small, color: colors.text },
  logout: { marginTop: spacing.md },
});
