import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ProgressApi } from '../services/ApiService';
import { AVATARS, countEarned, isUnlocked, loadCosmetic, saveCosmetic, validChoice } from '../services/cosmetics';
import { ProfileAvatar } from './rewardArt';
import { Card, SectionHeader } from './ui';
import { colors, palette, radius, spacing, type } from '../theme';

// Avatar profil anak. Avatar baru terbuka setiap mendapat lencana.
// Pilihan disimpan di HP per profil anak.
export function useAvatar(playerId) {
  const [look, setLook] = useState({ avatar: 0, background: 0 });
  const [earned, setEarned] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      (async () => {
        const c = await loadCosmetic(playerId);
        if (alive) setLook(c);
        try {
          const n = countEarned(await ProgressApi.badges(playerId));
          if (!alive) return;
          setEarned(n);
          setLook((prev) => ({ ...prev, avatar: validChoice(prev.avatar, n) }));
        } catch {
          // tanpa data lencana, avatar bawaan tetap dipakai
        }
      })();
      return () => {
        alive = false;
      };
    }, [playerId])
  );

  const choose = async (index) => {
    const next = { ...look, avatar: index };
    setLook(next);
    await saveCosmetic(playerId, next);
  };

  return { avatar: look.avatar, earned, choose };
}

export function AvatarRing({ index, size = 104 }) {
  return (
    <View style={styles.ring}>
      <ProfileAvatar index={index} size={size} />
    </View>
  );
}

export function AvatarGrid({ current, earned, onChoose }) {
  return (
    <>
      <SectionHeader title={`Koleksi avatar ${Math.min(earned, AVATARS.length - 1) + 1}/${AVATARS.length}`} icon="happy" iconTone="primary" />
      <Card>
        <Text style={styles.hint}>Setiap lencana baru membuka satu avatar. Ketuk untuk memakainya.</Text>
        <View style={styles.grid}>
          {AVATARS.map((a, i) => {
            const open = isUnlocked(i, earned);
            return (
              <Pressable
                key={a.id}
                disabled={!open}
                onPress={() => onChoose(i)}
                accessibilityRole="button"
                accessibilityLabel={open ? `Pakai avatar ${a.name}` : `${a.name}, terkunci`}
                style={[styles.cell, current === i && styles.cellOn]}
              >
                <ProfileAvatar index={i} size={60} locked={!open} />
                {!open ? (
                  <View style={styles.lock}>
                    <Ionicons name="lock-closed" size={14} color="#fff" />
                  </View>
                ) : null}
                <Text style={[styles.name, !open && styles.nameLocked]} numberOfLines={1}>
                  {open ? a.name : `Lencana ${i}`}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  ring: { backgroundColor: colors.white, borderRadius: 64, padding: 6, borderBottomWidth: 5, borderBottomColor: palette.blueMist },
  hint: { ...type.small, color: colors.textMuted, marginBottom: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm },
  cell: { width: '31%', alignItems: 'center', paddingVertical: 8, borderRadius: radius.md, borderWidth: 3, borderColor: 'transparent' },
  cellOn: { borderColor: palette.blue, backgroundColor: palette.blueSoft },
  lock: { position: 'absolute', top: 8, right: 14, backgroundColor: palette.ink, borderRadius: 10, padding: 3 },
  name: { ...type.smallStrong, fontSize: 13, color: colors.text, marginTop: 4 },
  nameLocked: { color: colors.textMuted },
});
