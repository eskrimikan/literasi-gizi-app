import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { PartnerApi, ProgressApi } from '../services/ApiService';
import {
  CURE_NEEDED,
  EVENT_TEXT,
  JUNK_LIMIT,
  MAX_ENERGY,
  MIN_QUIZ_ENERGY,
  canFeed,
  feed,
  isHealthy,
  loadFoodCache,
  loadJeru,
  moodOf,
  pickChoices,
  saveFoodCache,
  saveJeru,
  statusText,
} from '../services/jeru';
import { BACKGROUNDS, countEarned, isUnlocked, loadCosmetic, saveCosmetic, validChoice } from '../services/cosmetics';
import { Mascot, TopicSticker } from './illustrations';
import { FoodTable, PetBackground } from './rewardArt';
import { Button, IconButton, Pill } from './ui';
import { colors, fonts, palette, radius, shadow, spacing, type } from '../theme';

// Ruang Jeru (mirip game peliharaan): Jeru di tengah, energi dan level di atas,
// makanan di atas meja di bawah. Nutri-Level makanan dinilai CekJajan lewat aiko-int.
// Latar bisa diganti; latar baru terbuka setiap mendapat lencana.

const STICKER = {
  air: 'air-putih',
  brokoli: 'sayur-buah',
  sayur: 'sayur-buah',
  jagung: 'sayur-buah',
  yoghurt: 'protein',
  kentang: 'protein',
  ikan: 'protein',
  nasi: 'protein',
  soda: 'minuman-manis',
  eskrim: 'minuman-manis',
};
const stickerOf = (item) => STICKER[item.id] || (isHealthy(item.nutri_level) ? 'sayur-buah' : 'jajanan');

// Label melayang setelah Jeru makan: Nutri-Level baru terlihat sesudah dipilih,
// supaya anak menebak dulu mana yang bergizi.
function FloatingLevel({ info }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!info) return;
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [info, anim]);
  if (!info) return null;
  const healthy = isHealthy(info.level);
  const opacity = anim.interpolate({ inputRange: [0, 0.12, 0.7, 1], outputRange: [0, 1, 1, 0] });
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [24, -24] });
  const scale = anim.interpolate({ inputRange: [0, 0.15, 0.3], outputRange: [0.6, 1.12, 1], extrapolate: 'clamp' });
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.float, healthy ? styles.floatGood : styles.floatBad, { opacity, transform: [{ translateY }, { scale }] }]}
    >
      <Text style={styles.floatLevel}>Level {info.level}</Text>
      <Text style={styles.floatText}>
        {healthy ? 'Bergizi' : 'Kurang bergizi'}
        {info.gain > 0 ? ` · +${info.gain} energi` : ''}
      </Text>
    </Animated.View>
  );
}

function BackgroundPicker({ visible, current, earned, onPick, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.sheetBackdrop} onPress={onClose} accessibilityLabel="Tutup" />
      <View style={styles.sheet}>
        <View style={styles.sheetHead}>
          <Text style={styles.sheetTitle}>Ganti latar Jeru</Text>
          <IconButton icon="close" onPress={onClose} accessibilityLabel="Tutup" />
        </View>
        <Text style={styles.sheetHint}>Setiap lencana baru membuka satu latar. Lencanamu: {earned}</Text>
        <ScrollView contentContainerStyle={styles.thumbs}>
          {BACKGROUNDS.map((bg, i) => {
            const open = isUnlocked(i, earned);
            return (
              <Pressable
                key={bg.id}
                disabled={!open}
                onPress={() => onPick(i)}
                accessibilityRole="button"
                accessibilityLabel={open ? `Pakai latar ${bg.name}` : `${bg.name}, terkunci`}
                style={[styles.thumb, current === i && styles.thumbOn]}
              >
                <View style={styles.thumbArt}>
                  <PetBackground index={i} uid={`thumb${i}`} />
                  {!open ? (
                    <View style={styles.lock}>
                      <Ionicons name="lock-closed" size={22} color="#fff" />
                    </View>
                  ) : null}
                </View>
                <Text style={styles.thumbName} numberOfLines={1}>
                  {bg.name}
                </Text>
                <Text style={styles.thumbSub}>{i === 0 ? 'Bawaan' : open ? 'Terbuka' : `Lencana ke-${i}`}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function PetView({ playerId, token, onBack, bottomInset = 0 }) {
  const [jeru, setJeru] = useState(null);
  const [look, setLook] = useState({ avatar: 0, background: 0 });
  const [earned, setEarned] = useState(0);
  const [level, setLevel] = useState(null);
  const [food, setFood] = useState({ status: 'loading' });
  const [choices, setChoices] = useState([]);
  const [event, setEvent] = useState(null);
  const [wave, setWave] = useState(false);
  const [picker, setPicker] = useState(false);
  const [floatInfo, setFloatInfo] = useState(null);
  const [floating, setFloating] = useState(false);
  const floatTimer = useRef(null);
  const alive = useRef(true);

  // Muat ulang setiap layar dibuka, karena energi bisa berubah setelah kuis.
  useFocusEffect(
    useCallback(() => {
      alive.current = true;
      setEvent(null);
      (async () => {
        const [s, c] = await Promise.all([loadJeru(playerId), loadCosmetic(playerId)]);
        if (!alive.current) return;
        setJeru(s);
        setLook(c);
        try {
          const [badges, progress] = await Promise.all([ProgressApi.badges(playerId), ProgressApi.progress(playerId)]);
          if (!alive.current) return;
          const n = countEarned(badges);
          setEarned(n);
          setLevel(progress.level);
          setLook((prev) => ({ ...prev, background: validChoice(prev.background, n) }));
        } catch {
          // tanpa data lencana, latar bawaan tetap dipakai
        }
      })();
      return () => {
        alive.current = false;
      };
    }, [playerId])
  );

  const loadFood = useCallback(async () => {
    setFood({ status: 'loading' });
    const r = await PartnerApi.foodChoices(token);
    if (r.ok && r.items && r.items.length >= 3) {
      saveFoodCache(r);
      if (!alive.current) return;
      setFood({ status: 'ok', items: r.items, credit: r.credit, cached: false });
      setChoices(pickChoices(r.items));
      return;
    }
    if (r.unauthorized) return;
    const cache = await loadFoodCache();
    if (!alive.current) return;
    if (cache && cache.items && cache.items.length >= 3) {
      setFood({ status: 'ok', items: cache.items, credit: cache.credit, cached: true });
      setChoices(pickChoices(cache.items));
    } else {
      setFood({ status: 'down', message: r.message || 'Layanan mitra sedang tidak tersedia.' });
    }
  }, [token]);

  useEffect(() => {
    loadFood();
  }, [loadFood]);

  const onFeed = async (item) => {
    const { state, event: ev } = feed(jeru, item.nutri_level);
    setFloatInfo({ level: item.nutri_level, gain: state.energy - jeru.energy, at: Date.now() });
    setFloating(true);
    clearTimeout(floatTimer.current);
    floatTimer.current = setTimeout(() => alive.current && setFloating(false), 1800);
    setJeru(state);
    setEvent(ev);
    await saveJeru(playerId, state);
    setChoices(pickChoices(food.items));
  };

  const pickBackground = async (i) => {
    const next = { ...look, background: i };
    setLook(next);
    setPicker(false);
    await saveCosmetic(playerId, next);
  };

  const pokeJeru = () => {
    setWave(true);
    setTimeout(() => alive.current && setWave(false), 1200);
  };

  if (!jeru) {
    return (
      <View style={styles.fill}>
        <PetBackground index={0} uid="loading" />
      </View>
    );
  }

  let mood = moodOf(jeru);
  if (event === 'sick' || event === 'still-sick') mood = 'sick';
  else if (event === 'cured' || event === 'healthy') mood = 'party';
  else if (event === 'junk' || event === 'junk-warning') mood = 'wow';
  if (wave && !jeru.sick) mood = 'wave';

  const feedable = canFeed(jeru);
  const message = event ? EVENT_TEXT[event] : statusText(jeru);
  const low = jeru.energy < MIN_QUIZ_ENERGY;

  return (
    <View style={styles.fill}>
      <PetBackground index={look.background} uid="room" />
      <SafeAreaView style={styles.fill} edges={['top']}>
        {/* HUD atas: level, energi, ganti latar */}
        <View style={styles.hud}>
          {onBack ? <IconButton icon="arrow-back" onPress={onBack} accessibilityLabel="Kembali" /> : null}
          <View style={styles.levelBox}>
            <Ionicons name="star" size={18} color={palette.sunDark} />
            <Text style={styles.levelText}>{level ? `Lv ${level}` : 'Lv -'}</Text>
          </View>
          <View style={styles.energyBox} accessibilityLabel={`Energi Jeru ${jeru.energy} dari ${MAX_ENERGY}`}>
            <Ionicons name="flash" size={18} color={low ? palette.jeruDark : palette.leafDark} />
            <View style={styles.track}>
              <View style={[styles.fillBar, { width: `${(jeru.energy / MAX_ENERGY) * 100}%`, backgroundColor: low ? palette.jeru : palette.leaf }]} />
              {/* garis batas energi minimal untuk kuis */}
              <View style={[styles.minMark, { left: `${(MIN_QUIZ_ENERGY / MAX_ENERGY) * 100}%` }]} />
            </View>
            <Text style={styles.energyText}>{jeru.energy}</Text>
          </View>
          <IconButton icon="color-palette" tone="reward" onPress={() => setPicker(true)} accessibilityLabel="Ganti latar" />
        </View>

        <View style={styles.statusRow}>
          {jeru.sick ? (
            <Pill label={`Sakit · obat ${jeru.cure}/${CURE_NEEDED}`} tone="danger" icon="medkit" solid />
          ) : (
            <Pill label="Sehat" tone="success" icon="heart" solid />
          )}
          {!jeru.sick ? (
            <View style={styles.streak}>
              <Text style={styles.streakLabel}>Jajan C/D</Text>
              {Array.from({ length: JUNK_LIMIT }).map((_, i) => (
                <View key={i} style={[styles.dot, i < jeru.junkStreak && styles.dotOn]} />
              ))}
            </View>
          ) : null}
        </View>

        {/* Jeru di tengah */}
        <View style={styles.stage}>
          <View style={[styles.bubble, floating && styles.hidden]}>
            <Text style={styles.bubbleText}>{message}</Text>
            <View style={styles.bubbleTail} />
          </View>
          <Pressable onPress={pokeJeru} accessibilityRole="button" accessibilityLabel="Sapa Jeru">
            <Mascot size={200} mood={mood} />
          </Pressable>
          <FloatingLevel info={floatInfo} />
        </View>

        {/* Meja makan di bawah */}
        <View style={[styles.tableArea, { marginBottom: bottomInset }]}>
          <View style={styles.tableSvg}>
            <FoodTable height={110} />
          </View>
          <View style={styles.onTable}>
            {food.status === 'loading' ? (
              <View style={styles.plate}>
                <ActivityIndicator color={colors.primary} />
                <Text style={styles.plateText}>Menyiapkan makanan...</Text>
              </View>
            ) : null}
            {food.status === 'down' ? (
              <View style={styles.plate}>
                <Text style={styles.plateTitle}>Makanan belum bisa dimuat</Text>
                <Text style={styles.plateText}>{food.message}</Text>
                <Button title="Coba lagi" variant="secondary" size="sm" icon="refresh" block={false} onPress={loadFood} style={styles.retry} />
              </View>
            ) : null}
            {food.status === 'ok' && !feedable ? (
              <View style={styles.plate}>
                <Text style={styles.plateTitle}>Jeru sudah kenyang</Text>
                <Text style={styles.plateText}>Kerjakan kuis lagi, nanti Jeru lapar.</Text>
              </View>
            ) : null}
            {food.status === 'ok' && feedable
              ? choices.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => onFeed(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Beri ${item.name}`}
                    style={({ pressed }) => [styles.food, pressed && styles.foodPressed]}
                  >
                    <TopicSticker topic={stickerOf(item)} size={46} />
                    <Text style={styles.foodName} numberOfLines={2}>
                      {item.name}
                    </Text>
                  </Pressable>
                ))
              : null}
          </View>
          {food.status === 'ok' ? (
            <Text style={styles.credit}>
              {food.credit || 'Nilai gizi dinilai oleh CekJajan'}
              {food.cached ? ' · penilaian terakhir tersimpan' : ''}
            </Text>
          ) : null}
        </View>
      </SafeAreaView>

      <BackgroundPicker visible={picker} current={look.background} earned={earned} onPick={pickBackground} onClose={() => setPicker(false)} />
    </View>
  );
}

const glass = { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: radius.lg, ...shadow.sm };

const styles = StyleSheet.create({
  fill: { flex: 1 },
  hud: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  levelBox: { ...glass, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, height: 44 },
  levelText: { fontFamily: fonts.heading, fontSize: 17, color: colors.text },
  energyBox: { ...glass, flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, height: 44 },
  track: { flex: 1, height: 14, borderRadius: 7, backgroundColor: colors.border, overflow: 'hidden' },
  fillBar: { height: '100%', borderRadius: 7 },
  minMark: { position: 'absolute', top: 0, bottom: 0, width: 3, marginLeft: -1.5, backgroundColor: palette.ink, opacity: 0.55 },
  energyText: { fontFamily: fonts.heading, fontSize: 16, color: colors.text, minWidth: 28, textAlign: 'right' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, marginTop: spacing.sm },
  streak: { ...glass, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  streakLabel: { ...type.caption, color: colors.text, letterSpacing: 0, marginRight: 2 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.border },
  dotOn: { backgroundColor: palette.danger },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 4 },
  hidden: { opacity: 0 },
  float: { position: 'absolute', bottom: 190, alignSelf: 'center', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.lg, borderWidth: 2.5, borderColor: palette.ink, borderBottomWidth: 5 },
  floatGood: { backgroundColor: palette.leafSoft },
  floatBad: { backgroundColor: palette.dangerSoft },
  floatLevel: { fontFamily: fonts.display, fontSize: 24, color: colors.text, lineHeight: 28 },
  floatText: { ...type.smallStrong, color: colors.text },
  bubble: { ...glass, maxWidth: 300, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 6 },
  bubbleText: { ...type.smallStrong, color: colors.text, textAlign: 'center' },
  bubbleTail: {
    position: 'absolute',
    bottom: -7,
    alignSelf: 'center',
    width: 14,
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.92)',
    transform: [{ rotate: '45deg' }],
  },
  tableArea: { height: 214, marginHorizontal: spacing.sm },
  tableSvg: { position: 'absolute', left: 0, right: 0, bottom: 22 },
  onTable: { position: 'absolute', left: 12, right: 12, top: 0, height: 128, flexDirection: 'row', gap: 6, alignItems: 'flex-end', justifyContent: 'center' },
  food: {
    flex: 1,
    maxWidth: 96,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: palette.ink,
    borderBottomWidth: 4,
    borderRadius: radius.md,
    paddingVertical: 7,
    paddingHorizontal: 3,
    gap: 3,
  },
  foodPressed: { transform: [{ translateY: 2 }], borderBottomWidth: 2 },
  foodName: { ...type.smallStrong, fontSize: 13, lineHeight: 16, color: colors.text, textAlign: 'center', minHeight: 32 },
  plate: { ...glass, flex: 1, maxWidth: 320, padding: spacing.md, alignItems: 'center' },
  plateTitle: { ...type.bodyStrong, color: colors.text, textAlign: 'center' },
  plateText: { ...type.small, color: colors.textMuted, textAlign: 'center', marginTop: 2 },
  retry: { marginTop: spacing.sm },
  credit: { position: 'absolute', bottom: 0, alignSelf: 'center', ...type.caption, letterSpacing: 0, color: colors.text, backgroundColor: 'rgba(255,255,255,0.85)', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 999, overflow: 'hidden' },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(29,43,79,0.35)' },
  sheet: { backgroundColor: colors.background, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.md, maxHeight: '75%' },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetTitle: { ...type.h2, color: colors.text },
  sheetHint: { ...type.small, color: colors.textMuted, marginBottom: spacing.sm },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingBottom: spacing.lg },
  thumb: { width: '31%', padding: 4, borderRadius: radius.md, borderWidth: 3, borderColor: 'transparent' },
  thumbOn: { borderColor: palette.blue },
  thumbArt: { height: 120, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.surface },
  lock: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(29,43,79,0.45)', alignItems: 'center', justifyContent: 'center' },
  thumbName: { ...type.smallStrong, color: colors.text, marginTop: 4 },
  thumbSub: { ...type.caption, color: colors.textMuted, letterSpacing: 0 },
});
