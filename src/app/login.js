import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Cloud, Mascot, PatternBg, StarSticker, TopicSticker } from '../components/illustrations';
import { Banner, Button, Card, Field, RibbonTitle, Screen } from '../components/ui';
import { colors, fonts, palette, spacing, type } from '../theme';
import { friendlyError } from '../utils/labels';
import { hasErrors, validateLogin } from '../utils/validation';

export default function LoginScreen() {
  const { signInParent } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const found = validateLogin({ email, password });
    setErrors(found);
    setServerError('');
    if (hasErrors(found)) return;
    setLoading(true);
    try {
      await signInParent(email, password);
    } catch (e) {
      setServerError(friendlyError(e, 'Gagal masuk.'));
    } finally {
      setLoading(false);
    }
  };

  const hero = (
    <View style={styles.hero}>
      <View style={[styles.float, { top: 0, left: -28 }]}>
        <Cloud width={100} />
      </View>
      <View style={[styles.float, { top: 96, right: -30 }]}>
        <Cloud width={96} />
      </View>
      <View style={[styles.float, { top: 22, left: 24 }]}>
        <TopicSticker topic="sayur-buah" size={56} />
      </View>
      <View style={[styles.float, { top: 14, right: 28 }]}>
        <TopicSticker topic="air-putih" size={50} />
      </View>
      <View style={[styles.float, { top: 96, left: 30 }]}>
        <TopicSticker topic="protein" size={46} />
      </View>
      <View style={[styles.float, { top: 84, right: 34 }]}>
        <TopicSticker topic="jajanan" size={44} />
      </View>
      <View style={[styles.float, { top: 6, left: 116 }]}>
        <StarSticker size={24} />
      </View>
      <View style={[styles.float, { top: 70, right: 104 }]}>
        <StarSticker size={20} color="#fff" />
      </View>
      <View style={styles.spot}>
        <Mascot size={108} mood="wave" />
      </View>
      <RibbonTitle title="LiterasiGizi" tone="reward" style={styles.brand} />
      <Text style={styles.tagline}>Petualangan gizi seimbang bersama Jeru</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={styles.blue} />
        <PatternBg type="plus" color="#fff" opacity={0.22} gap={28} id="loginPlus" />
      </View>
      <Screen header={hero} bg="transparent" topColor="transparent" center contentStyle={styles.content}>
        <View style={styles.layer}>
          <Card padding={spacing.md + 4} style={styles.form}>
            <Text style={styles.heading}>Masuk sebagai orang tua</Text>
            <Banner message={serverError} />
            <Field
              label="Email"
              icon="mail-outline"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoComplete="email"
              placeholder="nama@email.com"
              error={errors.email}
              style={styles.field}
            />
            <Field
              label="Password"
              icon="lock-closed-outline"
              value={password}
              onChangeText={setPassword}
              secure
              placeholder="Password"
              error={errors.password}
              onSubmitEditing={submit}
              style={styles.field}
            />
            <Button title="Masuk" onPress={submit} loading={loading} />
            <View style={styles.links}>
              <Text style={styles.muted}>Belum punya akun? </Text>
              <Link href="/register" style={styles.link}>
                Daftar di sini
              </Link>
            </View>
          </Card>
        </View>

        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>atau kamu anak?</Text>
          <View style={styles.orLine} />
        </View>

        <Link href="/child-login" asChild>
          <Button title="Aku anak, mau belajar!" variant="reward" icon="happy" />
        </Link>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: palette.blueSky },
  blue: { ...StyleSheet.absoluteFillObject, backgroundColor: palette.blueSky },
  hero: { alignItems: 'center', paddingTop: spacing.md, paddingBottom: spacing.xs, overflow: 'hidden' },
  float: { position: 'absolute' },
  spot: {
    width: 138,
    height: 138,
    borderRadius: 69,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 4,
    borderColor: palette.sun,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 6,
    overflow: 'hidden',
  },
  brand: { alignSelf: 'center', marginTop: -18 },
  tagline: { ...type.smallStrong, fontSize: 13, color: '#fff', textAlign: 'center', marginTop: 6, opacity: 0.95 },
  content: { paddingTop: spacing.sm, paddingBottom: spacing.md },
  layer: { marginTop: spacing.xs },
  field: { marginBottom: 12 },
  form: { marginBottom: 0, borderWidth: 0, borderBottomWidth: 6, borderBottomColor: palette.blueDark },
  heading: { ...type.h2, fontSize: 19, color: colors.text, marginBottom: spacing.sm + 2 },
  links: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: spacing.sm + 4, flexWrap: 'wrap' },
  muted: { ...type.small, color: colors.textMuted },
  link: { fontFamily: fonts.bodyBold, fontSize: 14, color: palette.blue },
  orRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, marginBottom: spacing.sm + 4 },
  orLine: { flex: 1, height: 2, backgroundColor: 'rgba(255,255,255,0.45)', borderRadius: 2 },
  orText: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#fff', marginHorizontal: spacing.sm },
});
