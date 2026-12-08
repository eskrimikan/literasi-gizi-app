import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Mascot } from '../components/illustrations';
import { Banner, Button, Card, Field, HeroHeader, Layered, PinInput, Screen, SpeechBubble } from '../components/ui';
import { colors, spacing, type } from '../theme';
import { friendlyError } from '../utils/labels';
import { hasErrors, validateChildLogin } from '../utils/validation';

// Anak masuk dengan nama pengguna dan PIN yang dibuat orang tuanya.
export default function ChildLoginScreen() {
  const { signInChild } = useAuth();
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const found = validateChildLogin({ username, pin });
    setErrors(found);
    setServerError('');
    if (hasErrors(found)) return;
    setLoading(true);
    try {
      await signInChild(username, pin);
    } catch (e) {
      setServerError(friendlyError(e, 'Gagal masuk.'));
    } finally {
      setLoading(false);
    }
  };

  const header = (
    <HeroHeader eyebrow="Mode anak" title="Hai, teman kecil!" subtitle="Ayo masuk dan lanjutkan petualangan gizimu." overlap art={<Mascot size={108} mood="party" />} />
  );

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: '', headerStyle: { backgroundColor: colors.primary }, headerTintColor: colors.white }} />
      <Screen edges={[]} header={header} contentStyle={styles.content}>
        <Layered tone="reward" tilt={2.5} style={styles.card}>
        <Card padding={spacing.lg} style={styles.cardInner} clip>
          <Banner message={serverError} />
          <Field
            label="Nama pengguna"
            icon="person-outline"
            value={username}
            onChangeText={(v) => setUsername(v.toLowerCase())}
            placeholder="contoh: budi_kecil"
            autoCorrect={false}
            error={errors.username}
          />
          <PinInput label="PIN rahasia" value={pin} onChangeText={setPin} error={errors.pin} hint="4 sampai 6 angka dari orang tuamu." onSubmitEditing={submit} />
          <Button title="Ayo belajar!" variant="reward" size="lg" icon="rocket" onPress={submit} loading={loading} />
        </Card>
        </Layered>
        <View style={styles.tipRow}>
          <Mascot size={64} mood="think" />
          <SpeechBubble style={styles.tip}>
            <Text style={styles.tipText}>Lupa PIN? Minta orang tuamu melihatnya di aplikasi mereka.</Text>
          </SpeechBubble>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { paddingTop: 0 },
  card: { marginTop: -44 },
  cardInner: { marginBottom: 0 },
  tipRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  tip: { flex: 1, marginLeft: spacing.sm },
  tipText: { ...type.small, color: colors.text },
});
