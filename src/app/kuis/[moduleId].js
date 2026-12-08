import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LearningApi } from '../../services/ApiService';
import { Mascot, TopicSticker } from '../../components/illustrations';
import { Button, Caption, ErrorState, IconButton, Layered, Loading, Pill, Screen, SegmentBar } from '../../components/ui';
import { colors, fonts, ledge, palette, radius, shadow, spacing, type } from '../../theme';
import { friendlyError, topicLabel } from '../../utils/labels';

const DIFFICULTY = {
  1: { label: 'Mudah', tone: 'success' },
  2: { label: 'Sedang', tone: 'reward' },
  3: { label: 'Menantang', tone: 'accent' },
};
const LETTERS = ['A', 'B', 'C', 'D'];
const LETTER_TONES = [palette.sky, palette.berry, palette.blue, palette.jeru];

// Kuis adaptif (konteks Jalur Belajar & Kuis).
// Backend memilih tingkat kesulitan soal berikutnya dari jawaban sebelumnya.
export default function QuizScreen() {
  const { moduleId, playerId } = useLocalSearchParams();
  const started = useRef(false);
  const [sessionId, setSessionId] = useState(null);
  const [total, setTotal] = useState(0);
  const [number, setNumber] = useState(1);
  const [question, setQuestion] = useState(null);
  const [chosen, setChosen] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [pending, setPending] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const start = useCallback(async () => {
    try {
      setError(null);
      const data = await LearningApi.startQuiz(moduleId, playerId);
      setSessionId(data.sessionId);
      setTotal(data.totalQuestions);
      setQuestion(data.question);
    } catch (e) {
      setError(friendlyError(e, 'Gagal memulai kuis.'));
    }
  }, [moduleId, playerId]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    start();
  }, [start]);

  const answer = async (index) => {
    if (feedback || submitting) return;
    setChosen(index);
    setSubmitting(true);
    try {
      const res = await LearningApi.answer(sessionId, question.id, index);
      setFeedback({ isCorrect: res.isCorrect, correctIndex: res.correctIndex, explanation: res.explanation });
      setPending(res);
    } catch (e) {
      setChosen(null);
      setError(friendlyError(e, 'Jawaban gagal dikirim.'));
    } finally {
      setSubmitting(false);
    }
  };

  const next = () => {
    if (!pending) return;
    if (pending.finished && pending.result) {
      router.replace({ pathname: '/hasil', params: { result: JSON.stringify(pending.result), playerId, moduleId } });
      return;
    }
    if (!pending.nextQuestion) {
      setError('Soal untuk modul ini sudah habis tetapi kuis belum ditutup oleh server. Laporkan ke admin.');
      return;
    }
    setQuestion(pending.nextQuestion);
    setNumber((n) => n + 1);
    setChosen(null);
    setFeedback(null);
    setPending(null);
  };

  const hideHeader = <Stack.Screen options={{ headerShown: false }} />;

  if (error && !question) {
    return (
      <Screen edges={['top', 'bottom']}>
        {hideHeader}
        <ErrorState message={error} onRetry={error.includes('habis') ? undefined : start} />
        <Button title="Kembali" variant="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  if (!question) {
    return (
      <Screen edges={['top', 'bottom']} scroll={false}>
        {hideHeader}
        <Loading label="Menyiapkan soal..." />
      </Screen>
    );
  }

  const shownNumber = Math.min(number, total || number);
  const answered = shownNumber - (feedback ? 0 : 1);
  const mood = feedback ? (feedback.isCorrect ? 'party' : 'sad') : submitting ? 'think' : 'happy';
  const diff = DIFFICULTY[question.difficulty];

  const footer = feedback ? (
    <View style={[styles.sheet, feedback.isCorrect ? styles.sheetOk : styles.sheetNo]}>
      <View style={styles.sheetHead}>
        <View style={[styles.sheetIcon, { backgroundColor: feedback.isCorrect ? palette.leaf : palette.jeru }]}>
          <Ionicons name={feedback.isCorrect ? 'checkmark' : 'bulb'} size={22} color="#fff" />
        </View>
        <Text style={[styles.sheetTitle, { color: feedback.isCorrect ? palette.leafDark : palette.jeruDark }]}>
          {feedback.isCorrect ? 'Benar, hebat!' : 'Belum tepat, tidak apa-apa!'}
        </Text>
      </View>
      <Text style={styles.sheetText}>{feedback.explanation}</Text>
      <Button
        title={pending && pending.finished ? 'Lihat hasil' : 'Lanjut'}
        variant={feedback.isCorrect ? 'success' : 'reward'}
        iconRight={pending && pending.finished ? 'trophy' : 'arrow-forward'}
        onPress={next}
        style={styles.sheetButton}
      />
    </View>
  ) : (
    <Text style={styles.hint}>{submitting ? 'Memeriksa jawaban...' : 'Ketuk satu jawaban yang menurutmu benar.'}</Text>
  );

  return (
    <Screen edges={['top', 'bottom']} footer={footer}>
      {hideHeader}
      <View style={styles.topBar}>
        <IconButton icon="close" tone="neutral" size={40} onPress={() => router.back()} accessibilityLabel="Tutup kuis" />
        <SegmentBar total={total} value={answered} current={feedback ? undefined : shownNumber - 1} tone="reward" style={styles.segments} />
        <Text style={styles.counter}>
          {shownNumber}/{total}
        </Text>
      </View>

      <View style={styles.questionWrap}>
        <Layered tone="reward" tilt={2.5}>
        <View style={styles.questionCard}>
          <View style={styles.sticker} pointerEvents="none">
            <TopicSticker topic={question.topic} size={58} tilt={8} />
          </View>
          <View style={styles.metaRow}>
            <Caption color={colors.textMuted}>{topicLabel(question.topic)}</Caption>
            {diff ? <Pill label={diff.label} tone={diff.tone} icon="flash" style={styles.diff} /> : null}
          </View>
          <Text style={styles.question}>{question.text}</Text>
        </View>
        </Layered>
        <View style={styles.jeru} pointerEvents="none">
          <Mascot size={82} mood={mood} peek />
        </View>
      </View>

      {question.options.map((option, index) => {
        const isChosen = chosen === index;
        const isCorrect = feedback && feedback.correctIndex === index;
        const isWrong = feedback && isChosen && !feedback.isCorrect;
        const dim = feedback && !isCorrect && !isWrong;
        return (
          <Pressable
            key={`${question.id}-${index}`}
            onPress={() => answer(index)}
            disabled={Boolean(feedback) || submitting}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.option,
              isChosen && !feedback && styles.optionChosen,
              isCorrect && styles.optionCorrect,
              isWrong && styles.optionWrong,
              dim && styles.optionDim,
              pressed && !feedback && styles.optionPressed,
            ]}
          >
            <View
              style={[
                styles.letter,
                { backgroundColor: LETTER_TONES[index % LETTER_TONES.length] },
                isCorrect && { backgroundColor: palette.leaf },
                isWrong && { backgroundColor: palette.danger },
              ]}
            >
              {isCorrect ? (
                <Ionicons name="checkmark" size={20} color="#fff" />
              ) : isWrong ? (
                <Ionicons name="close" size={20} color="#fff" />
              ) : (
                <Text style={styles.letterText}>{LETTERS[index]}</Text>
              )}
            </View>
            <Text style={styles.optionText}>{option}</Text>
          </Pressable>
        );
      })}

      {error ? <Text style={styles.inlineError}>{error}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center' },
  segments: { flex: 1, marginHorizontal: spacing.sm + 2 },
  counter: { fontFamily: fonts.display, fontSize: 16, color: colors.text, minWidth: 34, textAlign: 'right' },

  questionWrap: { marginTop: 66, marginBottom: spacing.md },
  jeru: { position: 'absolute', left: 14, top: -59, zIndex: 2 },
  questionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.lg,
    paddingTop: spacing.lg + 4,
    minHeight: 150,
    ...shadow.md,
  },
  sticker: { position: 'absolute', right: -6, top: -22 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, paddingRight: 48 },
  diff: { marginLeft: spacing.sm },
  question: { ...type.h2, fontSize: 22, lineHeight: 30, color: colors.text },

  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderBottomWidth: ledge.md,
    borderBottomColor: colors.borderStrong,
    borderRadius: radius.md + 2,
    padding: spacing.sm + 4,
    marginBottom: spacing.sm + 2,
  },
  optionPressed: { borderBottomWidth: 2, marginTop: 3 },
  optionChosen: { borderColor: palette.blue, borderBottomColor: palette.blueDark, backgroundColor: palette.blueSoft },
  optionCorrect: { borderColor: palette.leaf, borderBottomColor: palette.leafDark, backgroundColor: palette.leafSoft },
  optionWrong: { borderColor: palette.danger, borderBottomColor: palette.dangerDark, backgroundColor: palette.dangerSoft },
  optionDim: { opacity: 0.5 },
  letter: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm + 4 },
  letterText: { fontFamily: fonts.display, fontSize: 18, color: '#fff' },
  optionText: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 23, color: colors.text },

  hint: { ...type.small, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.xs },
  sheet: { borderRadius: radius.lg, padding: spacing.md },
  sheetOk: { backgroundColor: palette.leafSoft },
  sheetNo: { backgroundColor: palette.jeruSoft },
  sheetHead: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs },
  sheetIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', marginRight: spacing.sm },
  sheetTitle: { ...type.h2, fontSize: 20 },
  sheetText: { ...type.small, fontSize: 15, lineHeight: 21, color: colors.text },
  sheetButton: { marginTop: spacing.md },
  inlineError: { ...type.small, color: colors.danger, marginVertical: spacing.sm, textAlign: 'center' },
});
