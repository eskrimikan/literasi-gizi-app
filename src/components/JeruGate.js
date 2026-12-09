import { useCallback, useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ProgressApi } from '../services/ApiService';
import { CURE_NEEDED, MIN_QUIZ_ENERGY, QUIZ_COST, afterQuiz, blocksQuiz, loadJeru, saveJeru } from '../services/jeru';
import { AVATARS, countEarned, loadCosmetic, newRewards, saveCosmetic } from '../services/cosmetics';
import { BADGE_NAMES } from '../utils/labels';
import { Mascot } from './illustrations';
import { PetBackground, ProfileAvatar } from './rewardArt';
import { Button, Card, Layered, ProgressBar } from './ui';
import { colors, palette, radius, spacing, type } from '../theme';

const openPet = (playerId) => router.push({ pathname: '/pet/[playerId]', params: { playerId } });

// Kartu di layar hasil kuis: energi Jeru berkurang, ajakan memberi makan (boleh dilewati).
export function JeruNotice({ playerId, quizKey }) {
  const [jeru, setJeru] = useState(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const before = await loadJeru(playerId);
      const after = afterQuiz(before, quizKey);
      if (after !== before) await saveJeru(playerId, after);
      if (alive) setJeru(after);
    })();
    return () => {
      alive = false;
    };
  }, [playerId, quizKey]);

  if (!jeru || hidden) return null;
  const blocked = blocksQuiz(jeru);

  return (
    <Layered tone="mascot" tilt={-2} style={styles.noticeWrap}>
      <Card style={styles.flush}>
        <View style={styles.noticeRow}>
          <Mascot size={86} mood={jeru.sick ? 'sick' : 'hungry'} />
          <View style={styles.flex}>
            <Text style={styles.noticeTitle}>Energi Jeru berkurang {QUIZ_COST}</Text>
            <ProgressBar value={jeru.energy} max={100} tone={jeru.energy < MIN_QUIZ_ENERGY ? 'mascot' : 'success'} height={12} style={styles.bar} />
            <Text style={styles.noticeText}>
              {jeru.sick
                ? `Jeru sedang sakit, jadi belum bisa ikut kuis. Beri ${CURE_NEEDED - jeru.cure} makanan bergizi supaya sembuh.`
                : blocked
                  ? `Energi Jeru ${jeru.energy}, padahal kuis butuh minimal ${MIN_QUIZ_ENERGY}. Beri makan Jeru dulu, ya!`
                  : 'Ayo beri makan supaya Jeru kuat menemanimu ke kuis berikutnya.'}
            </Text>
          </View>
        </View>
        <View style={styles.actions}>
          <Button title="Beri makan" variant="reward" icon="nutrition" onPress={() => openPet(playerId)} style={styles.flex} />
          <Button title="Nanti" variant="ghost" onPress={() => setHidden(true)} block={false} />
        </View>
      </Card>
    </Layered>
  );
}

// Penjaga sebelum mulai kuis: kalau energi Jeru kurang, munculkan popup beri makan.
export function useFeedGate(playerId) {
  const [open, setOpen] = useState(false);
  const [sick, setSick] = useState(false);
  const [energy, setEnergy] = useState(0);

  const check = useCallback(
    async (onOk) => {
      const s = await loadJeru(playerId);
      if (blocksQuiz(s)) {
        setSick(s.sick);
        setEnergy(s.energy);
        setOpen(true);
      } else onOk();
    },
    [playerId]
  );

  const modal = (
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <Mascot size={120} mood={sick ? 'sick' : 'hungry'} />
          <Text style={styles.dialogTitle}>{sick ? 'Jeru sedang sakit' : 'Jeru kehabisan energi'}</Text>
          <Text style={styles.dialogText}>
            {sick
              ? `Jeru belum bisa ikut kuis. Beri ${CURE_NEEDED} makanan bergizi supaya Jeru sembuh dulu.`
              : `Energi Jeru ${energy}, kuis butuh minimal ${MIN_QUIZ_ENERGY}. Beri makan Jeru dulu, pilih yang bergizi supaya cepat kenyang!`}
          </Text>
          <Button
            title={sick ? 'Rawat Jeru' : 'Beri makan Jeru'}
            variant="reward"
            icon="nutrition"
            onPress={() => {
              setOpen(false);
              openPet(playerId);
            }}
            style={styles.dialogBtn}
          />
          <Button title="Nanti" variant="ghost" onPress={() => setOpen(false)} style={styles.dialogBtnSm} />
        </View>
      </View>
    </Modal>
  );

  return [check, modal];
}

// Popup lencana baru: setiap lencana membuka avatar dan latar Jeru baru.
export function BadgeRewardModal({ playerId, newBadges }) {
  const [rewards, setRewards] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!newBadges || newBadges.length === 0) return undefined;
    let alive = true;
    (async () => {
      try {
        const badges = await ProgressApi.badges(playerId);
        const after = countEarned(badges);
        const list = newRewards(Math.max(0, after - newBadges.length), after);
        if (alive && list.length) {
          setRewards(list);
          setOpen(true);
        }
      } catch {
        // tanpa data lencana, popup tidak ditampilkan
      }
    })();
    return () => {
      alive = false;
    };
  }, [playerId, newBadges]);

  if (!rewards.length) return null;
  const last = rewards[rewards.length - 1];

  const useNow = async () => {
    const current = await loadCosmetic(playerId);
    await saveCosmetic(playerId, { ...current, avatar: last.index, background: last.index });
    setOpen(false);
  };

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <View style={styles.backdrop}>
        <View style={styles.dialog}>
          <Text style={styles.kicker}>Lencana baru!</Text>
          <Text style={styles.dialogTitle}>{newBadges.map((c) => BADGE_NAMES[c] || c).join(', ')}</Text>
          <Text style={styles.dialogText}>Hadiahmu: avatar baru untuk profil dan latar baru untuk ruang Jeru.</Text>
          <View style={styles.prizes}>
            <View style={styles.prize}>
              <View style={styles.avatars}>
                {rewards.map((r) => (
                  <ProfileAvatar key={r.index} index={r.index} size={rewards.length > 1 ? 56 : 80} />
                ))}
              </View>
              <Text style={styles.prizeName}>{rewards.map((r) => AVATARS[r.index].name).join(', ')}</Text>
            </View>
            <View style={styles.prize}>
              <View style={styles.bgPreview}>
                <PetBackground index={last.index} uid="reward" />
                <View style={styles.bgJeru}>
                  <Mascot size={52} mood="party" />
                </View>
              </View>
              <Text style={styles.prizeName}>{last.background.name}</Text>
            </View>
          </View>
          <Button title="Pakai sekarang" variant="reward" icon="sparkles" onPress={useNow} style={styles.dialogBtn} />
          <Button title="Nanti" variant="ghost" onPress={() => setOpen(false)} style={styles.dialogBtnSm} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flush: { marginBottom: 0 },
  noticeWrap: { marginTop: spacing.md, marginBottom: spacing.sm },
  noticeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 4 },
  noticeTitle: { ...type.h3, color: colors.text },
  bar: { marginVertical: 6 },
  noticeText: { ...type.small, color: colors.textMuted },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  backdrop: { flex: 1, backgroundColor: 'rgba(29,43,79,0.45)', alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  dialog: { width: '100%', maxWidth: 380, backgroundColor: colors.background, borderRadius: radius.xl, padding: spacing.lg, alignItems: 'center', borderBottomWidth: 6, borderBottomColor: palette.sunDark },
  kicker: { ...type.smallStrong, color: palette.jeruDark },
  dialogTitle: { ...type.h2, color: colors.text, textAlign: 'center', marginTop: spacing.sm },
  dialogText: { ...type.small, color: colors.textMuted, textAlign: 'center', marginTop: 6 },
  dialogBtn: { marginTop: spacing.md, alignSelf: 'stretch' },
  dialogBtnSm: { marginTop: 4, alignSelf: 'stretch' },
  prizes: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  prize: { flex: 1, alignItems: 'center' },
  avatars: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4, minHeight: 96, alignItems: 'center' },
  prizeName: { ...type.smallStrong, color: colors.text, textAlign: 'center', marginTop: 6 },
  bgPreview: { width: 96, height: 96, borderRadius: radius.md, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' },
  bgJeru: { paddingBottom: 4 },
});
