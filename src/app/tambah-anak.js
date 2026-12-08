import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { PlayerApi } from '../services/ApiService';
import { KidAvatar } from '../components/illustrations';
import { Banner, Button, Caption, Card, Chip, Field, FieldError, PinInput, Pill, Screen } from '../components/ui';
import { colors, palette, spacing, type } from '../theme';
import { friendlyError } from '../utils/labels';
import { hasErrors, validateChild } from '../utils/validation';

const GRADES = [1, 2, 3, 4, 5, 6];
const LIMITS = [10, 15, 20, 30];

function Group({ title, children }) {
  return (
    <Card padding={spacing.lg}>
      <Caption color={colors.primary} style={styles.groupTitle}>
        {title}
      </Caption>
      {children}
    </Card>
  );
}

// Form tambah profil anak (konteks Profil Keluarga & Pemain).
export default function AddChildScreen() {
  const [form, setForm] = useState({
    displayName: '',
    username: '',
    pin: '',
    confirmPin: '',
    grade: null,
    dailyLimit: '15',
    shareProgress: false,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async () => {
    const found = validateChild(form);
    setErrors(found);
    setServerError('');
    if (hasErrors(found)) return;
    setLoading(true);
    try {
      await PlayerApi.create({
        display_name: form.displayName.trim(),
        username: form.username,
        pin: form.pin,
        grade: form.grade,
        daily_limit_minutes: Number(form.dailyLimit),
        share_progress: form.shareProgress,
      });
      router.back();
    } catch (e) {
      if (e.code === 'CONFLICT') setErrors((prev) => ({ ...prev, username: e.message }));
      setServerError(friendlyError(e, 'Gagal menyimpan profil anak.'));
    } finally {
      setLoading(false);
    }
  };

  const name = form.displayName.trim() || 'Nama anak';

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen
        edges={['bottom']}
        footer={<Button title="Simpan profil anak" icon="checkmark-circle" onPress={submit} loading={loading} />}
      >
        <Card tape style={styles.preview} padding={spacing.lg}>
          <View style={styles.avatarRing}>
            <KidAvatar name={form.displayName || '?'} size={76} />
          </View>
          <View style={styles.previewInfo}>
            <Caption>Kartu pemain</Caption>
            <Text style={styles.previewName} numberOfLines={1}>
              {name}
            </Text>
            <View style={styles.pills}>
              <Pill label={form.grade ? `Kelas ${form.grade}` : 'Kelas ?'} tone="primary" icon="school" />
              <Pill label={`${form.dailyLimit || '?'} menit`} tone="info" icon="time" />
            </View>
          </View>
        </Card>

        <Banner message={serverError} />

        <Group title="Identitas">
          <Field
            label="Nama panggilan anak"
            icon="happy-outline"
            value={form.displayName}
            onChangeText={update('displayName')}
            autoCapitalize="words"
            placeholder="contoh: Budi"
            maxLength={50}
            error={errors.displayName}
          />
          <Text style={styles.label}>Kelas</Text>
          <View style={styles.gradeRow}>
            {GRADES.map((grade) => (
              <Chip key={grade} label={`${grade}`} selected={form.grade === grade} onPress={() => update('grade')(grade)} style={styles.gradeChip} />
            ))}
          </View>
          <FieldError message={errors.grade} />
          <Text style={styles.hint}>Urutan modul disesuaikan dengan jenjang kelas.</Text>
        </Group>

        <Group title="Login anak">
          <Field
            label="Nama pengguna"
            icon="at"
            value={form.username}
            onChangeText={(v) => update('username')(v.toLowerCase())}
            autoCorrect={false}
            placeholder="contoh: budi_kecil"
            maxLength={20}
            error={errors.username}
            hint="Huruf kecil, angka, atau garis bawah. 3-20 karakter."
          />
          <PinInput label="PIN anak" value={form.pin} onChangeText={update('pin')} error={errors.pin} hint="4 sampai 6 angka." />
          <PinInput label="Ulangi PIN" value={form.confirmPin} onChangeText={update('confirmPin')} error={errors.confirmPin} />
        </Group>

        <Group title="Waktu dan privasi">
          <Text style={styles.label}>Batas waktu belajar per hari</Text>
          <View style={styles.chips}>
            {LIMITS.map((limit) => (
              <Chip
                key={limit}
                label={`${limit} menit`}
                selected={form.dailyLimit === String(limit)}
                tone="info"
                onPress={() => update('dailyLimit')(String(limit))}
              />
            ))}
          </View>
          <Field
            value={form.dailyLimit}
            onChangeText={(v) => update('dailyLimit')(v.replace(/\D/g, ''))}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="5-60"
            error={errors.dailyLimit}
            hint="Atau ketik sendiri, 5 sampai 60 menit."
          />
          <View style={styles.switchRow}>
            <View style={styles.flex}>
              <Text style={styles.switchLabel}>Bagikan ringkasan progres</Text>
              <Text style={styles.hint}>Izinkan layanan mitra yang terhubung membaca ringkasan progres anak (tanpa data keluarga).</Text>
            </View>
            <Switch
              value={form.shareProgress}
              onValueChange={update('shareProgress')}
              trackColor={{ true: palette.blue, false: colors.border }}
              thumbColor="#fff"
            />
          </View>
        </Group>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  preview: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, backgroundColor: palette.blueSoft, borderColor: palette.blueMist },
  avatarRing: { backgroundColor: '#fff', borderRadius: 48, padding: 4 },
  previewInfo: { flex: 1, marginLeft: spacing.md },
  previewName: { ...type.h1, fontSize: 24, color: colors.text },
  pills: { flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' },
  groupTitle: { marginBottom: spacing.sm + 4 },
  label: { ...type.smallStrong, color: colors.text, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  gradeRow: { flexDirection: 'row' },
  gradeChip: { flex: 1, justifyContent: 'center', paddingHorizontal: 0, marginRight: 6 },
  hint: { ...type.small, fontSize: 13, color: colors.textMuted },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
  switchLabel: { ...type.h3, fontSize: 15, color: colors.text },
});
