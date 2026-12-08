// Halaman katalog design system "Piring Ceria" (hanya tampil saat pengembangan).
// Buka di /design-system untuk melihat semua token dan komponen reusable.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Redirect, Stack } from 'expo-router';
import { KidAvatar, Mascot, StarSticker, TopicSticker } from '../components/illustrations';
import {
  Banner,
  Body,
  Button,
  Caption,
  Card,
  Checkbox,
  Chip,
  Display,
  EmptyState,
  Field,
  Heading,
  HeroHeader,
  Layered,
  RibbonTitle,
  IconBadge,
  IconButton,
  LevelBar,
  ListRow,
  Medal,
  Pill,
  ProgressBar,
  Screen,
  SectionHeader,
  SegmentBar,
  Small,
  SpeechBubble,
  StatTile,
  Subtitle,
  Title,
} from '../components/ui';
import { colors, palette, radius, spacing } from '../theme';

const SWATCHES = [
  ['blue', 'Utama'],
  ['sun', 'Hadiah'],
  ['jeru', 'Maskot'],
  ['leaf', 'Benar'],
  ['berry', 'Aksen'],
  ['sky', 'Info'],
  ['danger', 'Bahaya'],
  ['ink', 'Teks'],
  ['cream', 'Latar'],
];
const MOODS = ['happy', 'wave', 'wow', 'think', 'sad', 'party'];
const TOPICS = ['jajanan', 'sayur-buah', 'protein', 'air-putih', 'minuman-manis', 'label-gizi'];

export default function DesignSystemScreen() {
  const [chip, setChip] = useState(1);
  const [check, setCheck] = useState(true);
  if (!__DEV__) return <Redirect href="/" />;

  return (
    <Screen
      edges={['top']}
      header={<HeroHeader eyebrow="Design system" title="Piring Ceria" subtitle="Token dan komponen LiterasiGizi" art={<Mascot size={92} mood="wave" />} />}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <SectionHeader title="Jeru si maskot" icon="happy" iconTone="mascot" />
      <Card>
        <View style={styles.wrap}>
          {MOODS.map((m) => (
            <View key={m} style={styles.moodItem}>
              <Mascot size={86} mood={m} />
              <Caption>{m}</Caption>
            </View>
          ))}
        </View>
      </Card>

      <SectionHeader title="Warna" icon="color-palette" />
      <View style={styles.wrap}>
        {SWATCHES.map(([key, label]) => (
          <View key={key} style={styles.swatchItem}>
            <View style={[styles.swatch, { backgroundColor: palette[key] }]} />
            <Small style={styles.swatchLabel}>{label}</Small>
            <Caption>{palette[key]}</Caption>
          </View>
        ))}
      </View>

      <SectionHeader title="Tipografi" icon="text" />
      <Card>
        <Display>Display 32</Display>
        <Title>Judul 26 Fredoka</Title>
        <Heading>Heading 21</Heading>
        <Subtitle>Subjudul 17</Subtitle>
        <Body>Teks bacaan 16 memakai Nunito supaya mudah dibaca anak SD.</Body>
        <Small muted>Teks kecil 14 untuk keterangan.</Small>
        <Caption>Caption 12</Caption>
      </Card>

      <SectionHeader title="Tombol" icon="hand-left" />
      <Button title="Utama" icon="play" />
      <View style={styles.gap} />
      <Button title="Hadiah / ajakan main" variant="reward" iconRight="arrow-forward" />
      <View style={styles.gap} />
      <Button title="Benar / lanjut" variant="success" icon="checkmark" />
      <View style={styles.gap} />
      <Button title="Sekunder" variant="secondary" icon="refresh" />
      <View style={styles.row}>
        <Button title="Kecil" size="sm" block={false} />
        <Button title="Bahaya" size="sm" variant="danger" block={false} style={styles.ml} />
        <Button title="Ghost" size="sm" variant="ghost" block={false} />
        <IconButton icon="close" tone="neutral" style={styles.ml} />
        <IconButton icon="heart" tone="accent" style={styles.ml} />
      </View>

      <SectionHeader title="Chip, pill, ikon" icon="pricetags" />
      <View style={styles.wrap}>
        {[1, 2, 3].map((g) => (
          <Chip key={g} label={`Kelas ${g}`} selected={chip === g} onPress={() => setChip(g)} />
        ))}
      </View>
      <View style={[styles.wrap, styles.gapSm]}>
        <Pill label="Sayur & Buah" tone="success" icon="leaf" />
        <Pill label="Menantang" tone="reward" icon="flash" />
        <Pill label="Baru" tone="accent" solid />
        <IconBadge icon="water" tone="info" />
        <IconBadge icon="flame" tone="mascot" solid shape="round" />
      </View>

      <SectionHeader title="Formulir" icon="create" />
      <Card>
        <Field label="Email" icon="mail-outline" placeholder="nama@email.com" />
        <Field label="Dengan error" icon="lock-closed-outline" placeholder="Password" error="Password minimal 8 karakter." />
        <Checkbox checked={check} onChange={setCheck}>Saya menyetujui pemrosesan data anak.</Checkbox>
        <Banner message="Pesan gagal dari server muncul di sini." />
        <Banner tone="success" message="Pesan berhasil." style={styles.noMb} />
      </Card>

      <SectionHeader title="Kartu" icon="albums" />
      <Card tape>
        <Subtitle>Kartu raised + selotip</Subtitle>
        <Small muted>Untuk konten utama seperti materi.</Small>
      </Card>
      <Card variant="flat">
        <Subtitle>Kartu flat</Subtitle>
      </Card>
      <Card variant="tinted" tone="success">
        <Subtitle>Kartu tinted</Subtitle>
      </Card>
      <Card variant="outline">
        <Subtitle>Kartu outline (aksi tambah)</Subtitle>
      </Card>

      <SectionHeader title="Kartu miring dan bertumpuk" icon="layers" />
      <Layered tone="reward" tilt={3}>
        <Card tilt={-1.5} clip style={styles.noMb}>
          <Subtitle>Layered + tilt + clip</Subtitle>
          <Small muted>Lempeng warna miring di belakang kartu, gaya arsip.</Small>
        </Card>
      </Layered>
      <View style={styles.row}>
        <Card tilt={-3} style={styles.mini}>
          <Subtitle>Miring kiri</Subtitle>
        </Card>
        <Card variant="solid" tone="primary" tilt={2.5} style={[styles.mini, styles.ml]}>
          <Subtitle color="#fff">Solid</Subtitle>
        </Card>
      </View>
      <View style={[styles.row, styles.gapSm]}>
        <RibbonTitle title="Pita biru" />
        <RibbonTitle title="Pita kuning" tone="reward" tilt={2} style={styles.ml} />
      </View>
      <View style={[styles.row, styles.gapSm]}>
        <StarSticker size={34} rotate={-10} />
        <StarSticker size={28} color="#1FC3D6" rotate={12} />
        <StarSticker size={30} color="#fff" rotate={4} />
      </View>

      <SectionHeader title="Progres" icon="stats-chart" />
      <Card>
        <ProgressBar value={60} />
        <View style={styles.gap} />
        <SegmentBar total={5} value={2} current={2} />
        <View style={styles.gap} />
        <LevelBar level={2} value={40} max={100} />
      </Card>
      <View style={styles.statsRow}>
        <StatTile icon="star" tone="reward" value="120" label="Poin" />
        <StatTile icon="rocket" tone="primary" value="2" label="Level" />
        <StatTile icon="trophy" tone="accent" value="3/8" label="Lencana" />
      </View>

      <SectionHeader title="Daftar, medali, ucapan" icon="list" />
      <Card padding={spacing.md}>
        <ListRow icon="mail" tone="accent" title="Email" subtitle="ortu@contoh.id" />
        <ListRow icon="shield-checkmark" tone="success" title="Privasi" subtitle="Hanya orang tua" onPress={() => {}} divider={false} />
      </Card>
      <View style={styles.wrap}>
        <Medal icon="leaf" tone="success" />
        <Medal icon="water" tone="info" />
        <Medal icon="star" tone="reward" />
        <Medal earned={false} />
      </View>
      <View style={[styles.row, styles.gapSm]}>
        <Mascot size={70} mood="happy" />
        <SpeechBubble style={styles.flex}>Halo! Aku Jeru, teman belajar gizimu.</SpeechBubble>
      </View>

      <SectionHeader title="Stiker topik dan avatar" icon="images" />
      <View style={styles.wrap}>
        {TOPICS.map((t, i) => (
          <TopicSticker key={t} topic={t} size={70} tilt={i % 2 ? 5 : -5} />
        ))}
        <TopicSticker topic="protein" size={70} locked />
      </View>
      <View style={[styles.wrap, styles.gapSm]}>
        {['Budi', 'Sari', 'Ayu', 'Raka', 'Dita', 'Nina'].map((n) => (
          <KidAvatar key={n} name={n} size={52} />
        ))}
      </View>

      <SectionHeader title="Keadaan kosong" icon="file-tray" />
      <Card>
        <EmptyState title="Belum ada data" message="Contoh tampilan saat data kosong." />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  moodItem: { alignItems: 'center', width: '30%' },
  swatchItem: { width: '30%', marginBottom: spacing.sm },
  swatch: { height: 52, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border },
  swatchLabel: { marginTop: 4 },
  gap: { height: spacing.sm + 2 },
  gapSm: { marginTop: spacing.sm },
  ml: { marginLeft: spacing.sm },
  noMb: { marginBottom: 0 },
  mini: { flex: 1 },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
});
