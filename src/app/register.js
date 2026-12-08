import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Mascot } from '../components/illustrations';
import { Banner, Button, Card, Checkbox, Field, Screen, SpeechBubble } from '../components/ui';
import { colors, palette, radius, spacing, type } from '../theme';
import { friendlyError } from '../utils/labels';
import { hasErrors, validateRegister } from '../utils/validation';

const STEPS = ['Buat akun orang tua', 'Tambah profil anak', 'Anak mulai belajar'];

// Pendaftaran hanya untuk orang tua. Sesuai Pasal 25 UU PDP, data anak
// diproses dengan persetujuan orang tua, jadi centang persetujuan wajib.
export default function RegisterScreen() {
  const { registerParent } = useAuth();
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '', consent: false });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async () => {
    const found = validateRegister(form);
    setErrors(found);
    setServerError('');
    if (hasErrors(found)) return;
    setLoading(true);
    try {
      await registerParent(form.email, form.password, form.consent);
    } catch (e) {
      setServerError(friendlyError(e, 'Pendaftaran gagal.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen edges={[]}>
        <View style={styles.introRow}>
          <Mascot size={78} mood="wave" />
          <SpeechBubble style={styles.bubble}>
            <Text style={styles.bubbleText}>Akun dibuat oleh orang tua. Setelah itu, buat profil anak dan pantau belajarnya.</Text>
          </SpeechBubble>
        </View>

        <View style={styles.steps}>
          {STEPS.map((step, i) => (
            <View key={step} style={styles.step}>
              <View style={[styles.stepNum, i === 0 && styles.stepNumActive]}>
                <Text style={[styles.stepNumText, i === 0 && styles.stepNumTextActive]}>{i + 1}</Text>
              </View>
              <Text style={[styles.stepText, i === 0 && styles.stepTextActive]}>{step}</Text>
            </View>
          ))}
        </View>

        <Card padding={spacing.lg}>
          <Banner message={serverError} />
          <Field
            label="Email orang tua"
            icon="mail-outline"
            value={form.email}
            onChangeText={update('email')}
            keyboardType="email-address"
            autoComplete="email"
            placeholder="nama@email.com"
            error={errors.email}
          />
          <Field
            label="Password"
            icon="lock-closed-outline"
            value={form.password}
            onChangeText={update('password')}
            secure
            placeholder="Minimal 8 karakter"
            error={errors.password}
          />
          <Field
            label="Ulangi password"
            icon="lock-closed-outline"
            value={form.confirmPassword}
            onChangeText={update('confirmPassword')}
            secure
            placeholder="Ketik ulang password"
            error={errors.confirmPassword}
          />
          <View style={styles.consent}>
            <Checkbox checked={form.consent} onChange={update('consent')} error={errors.consent}>
              Saya orang tua atau wali dan menyetujui data anak saya diproses untuk kegiatan belajar di LiterasiGizi (UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi).
            </Checkbox>
          </View>
          <Button title="Daftar dan masuk" icon="person-add" onPress={submit} loading={loading} />
        </Card>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  introRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  bubble: { flex: 1, marginLeft: spacing.sm },
  bubbleText: { ...type.small, color: colors.text },
  steps: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  step: { flex: 1, alignItems: 'center' },
  stepNum: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumActive: { backgroundColor: palette.blue, borderColor: palette.blue },
  stepNumText: { ...type.smallStrong, color: colors.textMuted },
  stepNumTextActive: { color: '#fff' },
  stepText: { ...type.small, fontSize: 12, lineHeight: 16, color: colors.textMuted, textAlign: 'center', marginTop: 4 },
  stepTextActive: { color: colors.text, fontFamily: type.smallStrong.fontFamily },
  consent: { backgroundColor: palette.blueSoft, borderRadius: radius.md, padding: spacing.sm + 4, paddingBottom: 0, marginBottom: spacing.md },
});
