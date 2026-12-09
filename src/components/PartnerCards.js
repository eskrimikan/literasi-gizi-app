import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { PartnerApi } from '../services/ApiService';
import { usePartner } from '../hooks/usePartner';
import { Button, Caption, Card, IconBadge, Layered, Pill, SectionHeader } from './ui';
import { colors, palette, radius, spacing, type } from '../theme';

// Kartu dari layanan mitra (lewat aiko-int).
// KartuPangan: soal tambahan di layar hasil kuis, data gizi dinilai CekJajan.
// BacaanPendamping: artikel untuk orang tua di tab Progres, dari JejakTumbuh.
// Kalau mitra mati, kartu menampilkan pesan dan tombol coba lagi, bukan crash.

const LEVEL_TONE = { A: 'success', B: 'info', C: 'reward', D: 'danger' };

function PartnerStatus({ state, title, loadingLabel, emptyLabel, onRetry }) {
  if (state.status === 'loading') {
    return (
      <Card variant="flat" style={styles.status}>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.statusText}>{loadingLabel}</Text>
      </Card>
    );
  }
  if (state.status === 'empty') {
    return (
      <Card variant="flat" style={styles.status}>
        <Ionicons name="file-tray-outline" size={20} color={colors.textMuted} />
        <Text style={styles.statusText}>{emptyLabel}</Text>
      </Card>
    );
  }
  if (state.status === 'down') {
    return (
      <Card variant="flat">
        <View style={styles.downRow}>
          <IconBadge icon="cloud-offline" tone="neutral" size={36} />
          <View style={styles.flex}>
            <Text style={styles.downTitle}>{title} belum bisa dimuat</Text>
            <Text style={styles.statusText}>{state.message}</Text>
          </View>
        </View>
        <Button title="Coba lagi" variant="secondary" size="sm" icon="refresh" block={false} onPress={onRetry} style={styles.retry} />
      </Card>
    );
  }
  return null;
}

export function KartuPangan({ token }) {
  const [state, reload] = usePartner(
    () => PartnerApi.quizCards(token),
    (r) => !r.cards || r.cards.length === 0,
    [token]
  );
  const [picked, setPicked] = useState(null);

  const header = <SectionHeader title="Tantangan kartu pangan" icon="nutrition" iconTone="mascot" />;

  if (state.status !== 'ok') {
    if (state.status === 'unauthorized') return null;
    return (
      <>
        {header}
        <PartnerStatus
          state={state}
          title="Kartu pangan"
          loadingLabel="Menyiapkan kartu pangan..."
          emptyLabel="Belum ada kartu pangan."
          onRetry={() => {
            setPicked(null);
            reload();
          }}
        />
      </>
    );
  }

  const card = state.data.cards[0];
  const done = picked !== null;
  const correct = done && picked === card.answer;

  return (
    <>
      {header}
      <Layered tone="mascot" tilt={-2.5} style={styles.layered}>
        <Card style={styles.flush}>
          <Caption color={palette.jeruDark}>Bonus soal</Caption>
          <Text style={styles.question}>{card.question}</Text>
          {card.options.map((option) => {
            const isAnswer = done && option === card.answer;
            const isWrong = done && option === picked && option !== card.answer;
            return (
              <Pressable
                key={option}
                disabled={done}
                onPress={() => setPicked(option)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.option,
                  pressed && styles.optionPressed,
                  isAnswer && styles.optionRight,
                  isWrong && styles.optionWrong,
                ]}
              >
                <Text style={styles.optionText}>{option}</Text>
                {isAnswer ? <Ionicons name="checkmark-circle" size={22} color={palette.leafDark} /> : null}
                {isWrong ? <Ionicons name="close-circle" size={22} color={colors.dangerDark} /> : null}
              </Pressable>
            );
          })}

          {done ? (
            <View style={styles.explain}>
              <Text style={[styles.verdict, { color: correct ? palette.leafDark : palette.jeruDark }]}>
                {correct ? 'Tepat sekali!' : 'Belum tepat, ini penjelasannya:'}
              </Text>
              <Text style={styles.body}>{card.explanation}</Text>
              {card.items.map((item) => (
                <View key={item.name} style={styles.itemRow}>
                  <Pill label={`Nutri-Level ${item.nutri_level}`} tone={LEVEL_TONE[item.nutri_level] || 'neutral'} />
                  <Text style={styles.itemText}>
                    {item.name}: sekitar {item.sendok_teh_gula} sdt gula
                    {item.label ? ` (${item.label})` : ''}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          <Text style={styles.credit}>{state.data.credit}</Text>
        </Card>
      </Layered>
    </>
  );
}

export function BacaanPendamping({ token, topic = 'gizi', limit = 3 }) {
  const [state, reload] = usePartner(
    () => PartnerApi.reading(token, topic, limit),
    (r) => !r.articles || r.articles.length === 0,
    [token, topic, limit]
  );

  const header = <SectionHeader title="Bacaan untuk orang tua" icon="book" iconTone="info" />;

  if (state.status !== 'ok') {
    if (state.status === 'unauthorized') return null;
    return (
      <>
        {header}
        <PartnerStatus
          state={state}
          title="Bacaan"
          loadingLabel="Memuat bacaan..."
          emptyLabel="Belum ada artikel untuk topik ini."
          onRetry={reload}
        />
      </>
    );
  }

  return (
    <>
      {header}
      {state.data.articles.map((article, i) => (
        <Card key={`${article.title}-${i}`} style={styles.article} tilt={i % 2 ? 0.8 : -0.8}>
          {article.category ? <Pill label={article.category} tone="info" style={styles.category} /> : null}
          <Text style={styles.articleTitle}>{article.title}</Text>
          {article.summary ? <Text style={styles.body}>{article.summary}</Text> : null}
          {article.url ? (
            <Pressable onPress={() => Linking.openURL(article.url)} hitSlop={8} style={styles.linkRow}>
              <Text style={styles.link}>Buka artikel</Text>
              <Ionicons name="open-outline" size={15} color={colors.primaryDark} />
            </Pressable>
          ) : null}
        </Card>
      ))}
      <Text style={styles.credit}>{state.data.credit}</Text>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  status: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  statusText: { ...type.small, color: colors.textMuted, flexShrink: 1 },
  downRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 4 },
  downTitle: { ...type.bodyStrong, color: colors.text },
  retry: { marginTop: spacing.sm + 4, alignSelf: 'flex-start' },
  layered: { marginBottom: spacing.sm },
  flush: { marginBottom: 0 },
  question: { ...type.h2, color: colors.text, marginTop: 2, marginBottom: spacing.sm + 4 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderBottomWidth: 4,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  optionPressed: { transform: [{ translateY: 2 }], borderBottomWidth: 2 },
  optionRight: { backgroundColor: palette.leafSoft, borderColor: palette.leaf },
  optionWrong: { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
  optionText: { ...type.bodyStrong, color: colors.text, flex: 1 },
  explain: { marginTop: spacing.xs },
  verdict: { ...type.h3, marginBottom: 2 },
  body: { ...type.small, color: colors.text, marginTop: 2 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  itemText: { ...type.small, color: colors.textMuted, flex: 1 },
  credit: { ...type.caption, color: colors.textFaint, marginTop: spacing.sm + 4, letterSpacing: 0 },
  article: { marginBottom: spacing.sm + 4 },
  category: { alignSelf: 'flex-start', marginBottom: spacing.xs },
  articleTitle: { ...type.h3, color: colors.text },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.sm },
  link: { ...type.smallStrong, color: colors.primaryDark },
});
