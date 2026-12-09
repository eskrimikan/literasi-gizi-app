import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL, INT_BASE_URL, PARTNERS } from '../../services/config';
import { PartnerApi } from '../../services/ApiService';
import { Mascot } from '../../components/illustrations';
import { Button, Card, HeroHeader, IconBadge, ListRow, Screen, SectionHeader } from '../../components/ui';
import { colors, palette, spacing, type } from '../../theme';
import { confirmAction } from '../../utils/dialog';

// on: true (aktif), false (tidak terhubung), null (sedang dicek)
function StatusDot({ on }) {
  const label = on === null ? 'Cek...' : on ? 'Aktif' : 'Mati';
  return (
    <View style={[styles.statusPill, { backgroundColor: on ? palette.leafSoft : colors.lockedSoft }]}>
      <View style={[styles.dot, { backgroundColor: on ? palette.leaf : colors.locked }]} />
      <Text style={[styles.statusText, { color: on ? palette.leafDark : colors.textMuted }]}>{label}</Text>
    </View>
  );
}

export default function AccountScreen() {
  const { session, signOut } = useAuth();
  const [intOnline, setIntOnline] = useState(null);

  useEffect(() => {
    let alive = true;
    PartnerApi.health().then((r) => alive && setIntOnline(Boolean(r.ok && r.status === 'ok')));
    return () => {
      alive = false;
    };
  }, []);

  const confirmSignOut = () => {
    confirmAction({
      title: 'Keluar',
      message: 'Yakin ingin keluar dari akun ini?',
      confirmText: 'Keluar',
      destructive: true,
      onConfirm: signOut,
    });
  };

  const header = <HeroHeader eyebrow="Pengaturan" title="Akun Saya" subtitle={session?.user?.email} art={<Mascot size={96} mood="happy" />} overlap />;

  return (
    <Screen header={header} contentStyle={styles.content}>
      <Card style={styles.first} padding={spacing.md}>
        <ListRow icon="mail" tone="accent" title="Email" subtitle={session?.user?.email} />
        <ListRow icon="shield-checkmark" tone="reward" title="Peran" subtitle="Orang tua (pengelola akun anak)" divider={false} />
      </Card>

      <SectionHeader title="Privasi data anak" icon="lock-closed" iconTone="success" />
      <Card variant="tinted" tone="success" style={styles.privacy}>
        <IconBadge icon="shield-checkmark" tone="success" solid size={40} />
        <Text style={styles.privacyText}>
          Data anak hanya bisa dilihat akun orang tua yang membuat profilnya. Tidak ada papan peringkat antaranak. Semua data saat pengembangan adalah data uji.
        </Text>
      </Card>

      <SectionHeader title="Layanan terhubung" icon="git-network" iconTone="info" />
      <Card padding={spacing.md}>
        <ListRow icon="server" tone="primary" title="LiterasiGizi API" subtitle={API_BASE_URL} right={<StatusDot on />} />
        <ListRow icon="git-merge" tone="info" title="aiko-int (integrasi)" subtitle={INT_BASE_URL} right={<StatusDot on={intOnline} />} />
        {PARTNERS.map((partner, i) => (
          <ListRow
            key={partner.name}
            icon="link"
            tone="accent"
            title={partner.name}
            subtitle={partner.usage}
            divider={i < PARTNERS.length - 1}
          />
        ))}
      </Card>

      <Button title="Keluar" variant="danger" icon="log-out" onPress={confirmSignOut} style={styles.logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 0 },
  first: { marginTop: -44 },
  privacy: { flexDirection: 'row', alignItems: 'flex-start' },
  privacyText: { ...type.small, color: colors.text, flex: 1, marginLeft: spacing.sm + 4 },
  statusPill: { flexDirection: 'row', alignItems: 'center', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 5 },
  statusText: { ...type.caption, letterSpacing: 0 },
  logout: { marginTop: spacing.lg },
});
