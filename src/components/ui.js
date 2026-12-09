// =============================================================================
// Komponen reusable design system "Piring Ceria".
// Semua layar menyusun tampilan dari komponen di file ini. Warna, ukuran huruf,
// jarak, dan bayangan diambil dari src/theme.js.
// =============================================================================
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors, fonts, ledge, palette, radius, shadow, spacing, tones, type } from '../theme';
import Svg, { Polygon } from 'react-native-svg';
import { Halftone, Mascot, PaperClip, Rosette } from './illustrations';

const toneOf = (name) => tones[name] || tones.primary;

// Nama varian lama tetap didukung supaya layar lama tidak rusak.
const VARIANT_ALIAS = { yellow: 'reward', pink: 'accent', green: 'success' };

// -----------------------------------------------------------------------------
// Kerangka layar
// -----------------------------------------------------------------------------
// header: elemen di paling atas (misalnya HeroHeader). footer: area tetap di bawah.
// center: isi diletakkan di tengah layar kalau lebih pendek dari layar.
export function Screen({
  children,
  header,
  hero,
  footer,
  scroll = true,
  edges = ['top'],
  refreshControl,
  contentStyle,
  padded = true,
  bg = colors.background,
  topColor,
  center = false,
}) {
  const top = header || hero;
  const body = (
    <>
      {top}
      <View style={[padded && styles.screenContent, contentStyle]}>{children}</View>
    </>
  );
  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: topColor || bg }]} edges={edges}>
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          style={{ backgroundColor: bg }}
          contentContainerStyle={[styles.grow, center && styles.centerV]}
          showsVerticalScrollIndicator={false}
        >
          {body}
        </ScrollView>
      ) : (
        <View style={[styles.flex, { backgroundColor: bg }]}>{body}</View>
      )}
      {footer ? <View style={[styles.footer, { backgroundColor: bg }]}>{footer}</View> : null}
    </SafeAreaView>
  );
}

// Header berwarna dengan sudut bawah membulat, pola titik, dan ilustrasi di kanan.
// tone: primary | reward | success | accent | info | mascot | paper
// overlap: beri ruang di bawah untuk kartu yang menumpuk ke atas header.
export function HeroHeader({ eyebrow, title, subtitle, tone = 'primary', right, art, children, style, minHeight, overlap }) {
  const isPaper = tone === 'paper';
  const t = isPaper ? null : toneOf(tone);
  const bg = isPaper ? colors.surface : tone === 'primary' ? palette.blue : t.main;
  const onColor = isPaper || tone === 'reward' ? colors.text : colors.white;
  return (
    <View style={[styles.hero, { backgroundColor: bg, minHeight }, overlap && styles.heroOverlap, isPaper && styles.heroPaper, style]}>
      <View style={styles.heroDots} pointerEvents="none">
        <Halftone width={240} height={150} color={isPaper ? palette.blue : '#fff'} opacity={isPaper ? 0.07 : 0.16} />
      </View>
      {art ? (
        <View style={[styles.heroArt, overlap && styles.heroArtOverlap]} pointerEvents="none">
          {art}
        </View>
      ) : null}
      <View style={styles.heroTop}>
        <View style={styles.flex}>
          {eyebrow ? <Text style={[styles.eyebrow, { color: onColor, opacity: 0.8 }]}>{eyebrow}</Text> : null}
          {title ? <Text style={[styles.heroTitle, { color: onColor }, art && styles.heroTitleWithArt]}>{title}</Text> : null}
          {subtitle ? (
            <Text style={[styles.heroSubtitle, { color: onColor }, art && styles.heroTitleWithArt]}>{subtitle}</Text>
          ) : null}
        </View>
        {right ? <View style={styles.heroRight}>{right}</View> : null}
      </View>
      {children}
    </View>
  );
}
// Nama lama.
export function Hero({ title, subtitle, art, children, color }) {
  return (
    <HeroHeader title={title} subtitle={subtitle} art={art} tone="primary" style={color ? { backgroundColor: color } : null}>
      {children}
    </HeroHeader>
  );
}

// -----------------------------------------------------------------------------
// Teks
// -----------------------------------------------------------------------------
const textStyle = (base) =>
  function TextComp({ children, style, muted, center, color, numberOfLines }) {
    return (
      <Text
        numberOfLines={numberOfLines}
        style={[base, muted && styles.muted, center && styles.center, color && { color }, style]}
      >
        {children}
      </Text>
    );
  };

export const Display = textStyle([type.display, { color: colors.text }]);
export const Title = textStyle([type.h1, { color: colors.text }]);
export const Heading = textStyle([type.h2, { color: colors.text }]);
export const Subtitle = textStyle([type.h3, { color: colors.text }]);
export const Body = textStyle([type.body, { color: colors.text }]);
export const Small = textStyle([type.small, { color: colors.text }]);
export function Caption({ children, style, color = colors.textMuted }) {
  return <Text style={[type.caption, styles.caption, { color }, style]}>{children}</Text>;
}

// -----------------------------------------------------------------------------
// Kartu
// -----------------------------------------------------------------------------
// variant: raised (putih, bayangan) | flat (krem) | outline (garis putus) | tinted (warna lembut tone)
// tilt: kemiringan dalam derajat (kartu "ditempel" miring). clip: penjepit kertas di pojok.
export function Card({ children, style, onPress, disabled, variant = 'raised', tone, tape, clip, tilt, padding = spacing.md }) {
  const t = tone ? toneOf(tone) : null;
  const look = [
    styles.card,
    { padding },
    variant === 'raised' && styles.cardRaised,
    variant === 'flat' && styles.cardFlat,
    variant === 'outline' && styles.cardOutline,
    variant === 'tinted' && t && { backgroundColor: t.soft, borderColor: t.soft },
    variant === 'solid' && t && { backgroundColor: t.main, borderColor: t.dark, borderWidth: 2, borderBottomWidth: 5 },
    tilt ? { transform: [{ rotate: `${tilt}deg` }] } : null,
  ];
  const content = (
    <>
      {tape ? <Tape color={typeof tape === 'string' ? tape : undefined} /> : null}
      {clip ? (
        <View style={styles.clip} pointerEvents="none">
          <PaperClip size={22} />
        </View>
      ) : null}
      {children}
    </>
  );
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        style={({ pressed }) => [look, pressed && styles.cardPressed, style]}
      >
        {content}
      </Pressable>
    );
  }
  return <View style={[look, style]}>{content}</View>;
}

// Selotip kertas di atas kartu (aksen gaya scrapbook).
export function Tape({ color = 'rgba(255, 200, 58, 0.55)', rotate = -4, style }) {
  return <View pointerEvents="none" style={[styles.tape, { backgroundColor: color, transform: [{ rotate: `${rotate}deg` }] }, style]} />;
}

// Kartu bertumpuk: lempengan warna miring di belakang kartu (gaya arsip/stiker).
// style untuk ukuran dan jarak luar; kartu di dalamnya tetap memakai Card.
export function Layered({ children, tone = 'reward', tilt = 3, offset = 8, style }) {
  const t = toneOf(tone);
  return (
    <View style={[styles.layered, style]}>
      <View
        pointerEvents="none"
        style={[
          styles.slab,
          { backgroundColor: t.main, borderColor: t.dark, top: offset, left: offset * 0.6, right: -offset * 0.6, bottom: -offset * 0.4 },
          { transform: [{ rotate: `${tilt}deg` }] },
        ]}
      />
      {children}
    </View>
  );
}

// Judul pita berbentuk segi enam memanjang (seperti papan menu permainan).
export function RibbonTitle({ title, tone = 'primary', tilt = -2, style, size = 'md' }) {
  const t = toneOf(tone);
  const [w, setW] = useState(0);
  const h = size === 'lg' ? 52 : 40;
  const tip = h * 0.38;
  return (
    <View
      style={[styles.ribbon, { height: h, paddingHorizontal: tip + 12, transform: [{ rotate: `${tilt}deg` }] }, style]}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
    >
      {w > 0 ? (
        <Svg width={w + 4} height={h + 6} style={styles.ribbonSvg}>
          <Polygon
            points={`${tip + 2},${4} ${w - tip + 2},${4} ${w + 2},${h / 2 + 4} ${w - tip + 2},${h + 4} ${tip + 2},${h + 4} 2,${h / 2 + 4}`}
            fill={t.dark}
          />
          <Polygon
            points={`${tip + 2},1 ${w - tip + 2},1 ${w + 2},${h / 2 + 1} ${w - tip + 2},${h + 1} ${tip + 2},${h + 1} 2,${h / 2 + 1}`}
            fill={t.main}
            stroke="#fff"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </Svg>
      ) : null}
      <Text style={[styles.ribbonText, { color: t.on, fontSize: size === 'lg' ? 24 : 18 }]}>{title}</Text>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Tombol
// -----------------------------------------------------------------------------
// variant: primary | reward | success | accent | danger | secondary | ghost | dangerGhost
// size: lg | md | sm
export function Button({ title, onPress, variant = 'primary', size = 'md', loading, disabled, icon, iconRight, style, block = true }) {
  const v = VARIANT_ALIAS[variant] || variant;
  const isGhost = v === 'ghost' || v === 'dangerGhost';
  const isSecondary = v === 'secondary';
  const t = isGhost || isSecondary ? null : toneOf(v);
  const bg = isGhost ? 'transparent' : isSecondary ? colors.surface : t.main;
  const edge = isGhost ? 'transparent' : isSecondary ? colors.borderStrong : t.dark;
  const fg = v === 'dangerGhost' ? colors.danger : isGhost ? colors.primary : isSecondary ? colors.text : t.on;
  const height = size === 'lg' ? 60 : size === 'sm' ? 42 : 54;
  const depth = isGhost ? 0 : size === 'sm' ? ledge.sm : ledge.md;
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      style={({ pressed }) => [
        styles.button,
        {
          minHeight: height,
          backgroundColor: bg,
          borderBottomWidth: depth,
          borderBottomColor: edge,
          borderRadius: size === 'sm' ? radius.md - 2 : radius.md + 2,
          alignSelf: block ? 'stretch' : 'flex-start',
        },
        isSecondary && styles.buttonSecondary,
        pressed && !isDisabled && depth > 0 && { borderBottomWidth: 1, marginTop: depth - 1 },
        pressed && isGhost && { opacity: 0.6 },
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon ? <Ionicons name={icon} size={size === 'sm' ? 17 : 20} color={fg} style={styles.buttonIcon} /> : null}
          <Text style={[styles.buttonText, size === 'sm' && styles.buttonTextSm, { color: fg }]}>{title}</Text>
          {iconRight ? <Ionicons name={iconRight} size={size === 'sm' ? 17 : 20} color={fg} style={styles.buttonIconRight} /> : null}
        </View>
      )}
    </Pressable>
  );
}

export function IconButton({ icon, onPress, tone = 'neutral', size = 44, accessibilityLabel, style }) {
  const t = toneOf(tone);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      style={({ pressed }) => [
        styles.iconButton,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: t.main, borderBottomColor: t.dark },
        pressed && { borderBottomWidth: 1, marginTop: 2 },
        style,
      ]}
    >
      <Ionicons name={icon} size={size * 0.48} color={t.on} />
    </Pressable>
  );
}

// -----------------------------------------------------------------------------
// Formulir
// -----------------------------------------------------------------------------
export function Field({ label, error, hint, secure, style, icon, ...inputProps }) {
  const [hidden, setHidden] = useState(Boolean(secure));
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputWrap, focused && styles.inputFocused, error && styles.inputError]}>
        {icon ? <Ionicons name={icon} size={20} color={focused ? colors.primary : colors.textFaint} style={styles.inputIcon} /> : null}
        <TextInput
          style={styles.input}
          placeholderTextColor={colors.textFaint}
          secureTextEntry={hidden}
          autoCapitalize="none"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...inputProps}
        />
        {secure ? (
          <Pressable onPress={() => setHidden((v) => !v)} hitSlop={10} accessibilityLabel="Tampilkan atau sembunyikan">
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={22} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? <FieldError message={error} /> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

// Input PIN berbentuk kotak-kotak (4-6 angka). Teks asli ada di TextInput tersembunyi.
export function PinInput({ label, value, onChangeText, length = 6, error, hint, onSubmitEditing }) {
  const ref = useRef(null);
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable onPress={() => ref.current && ref.current.focus()} style={styles.pinRow} accessibilityLabel={label || 'PIN'}>
        {Array.from({ length }).map((_, i) => {
          const filled = i < value.length;
          const active = focused && i === Math.min(value.length, length - 1);
          return (
            <View key={i} style={[styles.pinBox, filled && styles.pinBoxFilled, active && styles.pinBoxActive, error && styles.inputError]}>
              {filled ? <View style={styles.pinDot} /> : i >= 4 ? <Text style={styles.pinOptional}>·</Text> : null}
            </View>
          );
        })}
        <TextInput
          ref={ref}
          value={value}
          onChangeText={(v) => onChangeText(v.replace(/\D/g, '').slice(0, length))}
          keyboardType="number-pad"
          maxLength={length}
          secureTextEntry
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSubmitEditing={onSubmitEditing}
          style={styles.pinHidden}
          caretHidden
        />
      </Pressable>
      {error ? <FieldError message={error} /> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export function FieldError({ message }) {
  if (!message) return null;
  return (
    <View style={styles.errorRow}>
      <Ionicons name="alert-circle" size={15} color={colors.danger} />
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

export function Chip({ label, selected, onPress, tone = 'primary', icon, style }) {
  const t = toneOf(tone);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        selected && { backgroundColor: t.main, borderColor: t.main, borderBottomColor: t.dark },
        pressed && { borderBottomWidth: 1, marginTop: 2 },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={15} color={selected ? t.on : colors.textMuted} style={styles.chipIcon} /> : null}
      <Text style={[styles.chipText, selected && { color: t.on }]}>{label}</Text>
    </Pressable>
  );
}

export function Checkbox({ checked, onChange, children, error, tone = 'primary' }) {
  const t = toneOf(tone);
  return (
    <View style={styles.field}>
      <Pressable
        onPress={() => onChange(!checked)}
        style={styles.checkRow}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
      >
        <View
          style={[
            styles.checkBox,
            checked && { backgroundColor: t.main, borderColor: t.main },
            error && styles.inputError,
          ]}
        >
          {checked ? <Ionicons name="checkmark" size={18} color={colors.white} /> : null}
        </View>
        <Text style={[type.small, styles.flex, { color: colors.text }]}>{children}</Text>
      </Pressable>
      <FieldError message={error} />
    </View>
  );
}

// -----------------------------------------------------------------------------
// Label dan status
// -----------------------------------------------------------------------------
export function Pill({ label, tone = 'primary', icon, solid, style }) {
  const t = toneOf(tone);
  return (
    <View style={[styles.pill, { backgroundColor: solid ? t.main : t.soft }, style]}>
      {icon ? <Ionicons name={icon} size={13} color={solid ? t.on : t.dark} style={styles.pillIcon} /> : null}
      <Text style={[styles.pillText, { color: solid ? t.on : t.dark }]}>{label}</Text>
    </View>
  );
}
// Nama lama: Tag menerima color/bg langsung.
export function Tag({ label, color = colors.mascotDark, bg = colors.mascotSoft, icon }) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      {icon ? <Ionicons name={icon} size={13} color={color} style={styles.pillIcon} /> : null}
      <Text style={[styles.pillText, { color }]}>{label}</Text>
    </View>
  );
}

export function IconBadge({ icon, tone = 'primary', size = 44, solid, shape = 'square', style }) {
  const t = toneOf(tone);
  return (
    <View
      style={[
        styles.iconBadge,
        {
          width: size,
          height: size,
          borderRadius: shape === 'round' ? size / 2 : size * 0.32,
          backgroundColor: solid ? t.main : t.soft,
        },
        style,
      ]}
    >
      <Ionicons name={icon} size={size * 0.5} color={solid ? t.on : t.dark} />
    </View>
  );
}

export function Banner({ message, tone = 'danger', style }) {
  if (!message) return null;
  const map = { danger: 'danger', info: 'reward', success: 'success' };
  const t = toneOf(map[tone] || tone);
  const icon = tone === 'danger' ? 'alert-circle' : tone === 'success' ? 'checkmark-circle' : 'information-circle';
  return (
    <View style={[styles.banner, { backgroundColor: t.soft }, style]}>
      <Ionicons name={icon} size={20} color={t.dark} />
      <Text style={styles.bannerText}>{message}</Text>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Progres
// -----------------------------------------------------------------------------
export function ProgressBar({ value, max = 100, tone = 'success', color, track, style, height = 14 }) {
  const ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const fill = color || toneOf(tone).main;
  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }, track && { backgroundColor: track }, style]}>
      <View style={[styles.fill, { width: `${ratio * 100}%`, backgroundColor: fill, borderRadius: height / 2 }]}>
        {ratio > 0.06 && height >= 10 ? <View style={[styles.fillShine, { borderRadius: height / 2 }]} /> : null}
      </View>
    </View>
  );
}

// Batang bersegmen, misalnya 3 dari 5 soal.
export function SegmentBar({ total, value, tone = 'reward', height = 12, style, current }) {
  const t = toneOf(tone);
  return (
    <View style={[styles.segments, style]}>
      {Array.from({ length: Math.max(total, 1) }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.segment,
            { height, borderRadius: height / 2 },
            i < value && { backgroundColor: t.main },
            current === i && { backgroundColor: t.soft, borderWidth: 2, borderColor: t.main },
          ]}
        />
      ))}
    </View>
  );
}

// Level pemain: lencana Lv, batang, dan angka.
export function LevelBar({ level, value, max, tone = 'success', style, dark }) {
  const t = toneOf(tone);
  return (
    <View style={[styles.levelRow, style]}>
      <View style={[styles.levelChip, { backgroundColor: t.main, borderBottomColor: t.dark }]}>
        <Text style={[styles.levelChipText, { color: t.on }]}>Lv {level}</Text>
      </View>
      <ProgressBar value={value} max={max} tone={tone} height={14} style={styles.flex} track={dark ? 'rgba(255,255,255,0.25)' : undefined} />
      <Text style={[styles.levelNumbers, dark && { color: colors.white }]}>
        {value}/{max}
      </Text>
    </View>
  );
}

// -----------------------------------------------------------------------------
// Ringkasan dan daftar
// -----------------------------------------------------------------------------
export function StatTile({ icon, tone = 'primary', value, label, art, style }) {
  return (
    <View style={[styles.stat, style]}>
      {art || (icon ? <IconBadge icon={icon} tone={tone} size={36} shape="round" /> : null)}
      <Text style={styles.statValue} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function SectionHeader({ title, icon, iconTone = 'primary', actionLabel, onAction, style, ribbon }) {
  if (ribbon) {
    return (
      <View style={[styles.sectionRow, styles.sectionRibbon, style]}>
        <RibbonTitle title={title} tone={typeof ribbon === 'string' ? ribbon : 'primary'} tilt={-1.5} />
      </View>
    );
  }
  return (
    <View style={[styles.sectionRow, style]}>
      {icon ? <IconBadge icon={icon} tone={iconTone} size={28} style={styles.sectionIcon} /> : null}
      <Text style={styles.section}>{title}</Text>
      {actionLabel ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
// Nama lama.
export function SectionTitle({ children, style, icon }) {
  return <SectionHeader title={children} icon={icon} style={style} />;
}

export function ListRow({ icon, tone = 'primary', title, subtitle, right, onPress, divider = true }) {
  const inner = (
    <View style={[styles.listRow, divider && styles.listDivider]}>
      {icon ? <IconBadge icon={icon} tone={tone} size={40} /> : null}
      <View style={[styles.flex, icon && { marginLeft: spacing.sm + 4 }]}>
        <Text style={styles.listTitle}>{title}</Text>
        {subtitle ? <Text style={styles.listSubtitle}>{subtitle}</Text> : null}
      </View>
      {right !== undefined ? right : onPress ? <Ionicons name="chevron-forward" size={20} color={colors.textFaint} /> : null}
    </View>
  );
  if (!onPress) return inner;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.6 }}>
      {inner}
    </Pressable>
  );
}

// Gelembung ucapan untuk maskot.
export function SpeechBubble({ children, tail = 'left', tone, style }) {
  const t = tone ? toneOf(tone) : null;
  const bg = t ? t.main : colors.surface;
  return (
    <View style={[styles.bubble, { backgroundColor: bg }, !t && styles.bubbleBorder, style]}>
      <View
        style={[
          styles.bubbleTail,
          { backgroundColor: bg },
          !t && styles.bubbleTailBorder,
          tail === 'left' && styles.tailLeft,
          tail === 'bottom' && styles.tailBottom,
          tail === 'right' && styles.tailRight,
        ]}
      />
      {typeof children === 'string' ? <Text style={[styles.bubbleText, t && { color: t.on }]}>{children}</Text> : children}
    </View>
  );
}

// Medali lencana: roset + ikon.
export function Medal({ icon = 'ribbon', tone = 'reward', earned = true, size = 68 }) {
  const t = toneOf(tone);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={StyleSheet.absoluteFill}>
        <Rosette size={size} color={t.main} dark={t.dark} locked={!earned} />
      </View>
      <Ionicons name={earned ? icon : 'lock-closed'} size={size * 0.34} color={earned ? t.dark : colors.locked} />
    </View>
  );
}

// -----------------------------------------------------------------------------
// Keadaan layar: memuat, kosong, gagal
// -----------------------------------------------------------------------------
function BouncingMascot({ mood, size }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: -8, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 420, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [y]);
  return (
    <Animated.View style={{ transform: [{ translateY: y }] }}>
      <Mascot size={size} mood={mood} />
    </Animated.View>
  );
}

export function Loading({ label = 'Sebentar ya...' }) {
  return (
    <View style={styles.state}>
      <BouncingMascot mood="think" size={92} />
      <Text style={[type.smallStrong, styles.stateLabel]}>{label}</Text>
    </View>
  );
}

export function EmptyState({ title, message, action, mood = 'wow' }) {
  return (
    <View style={styles.state}>
      <Mascot size={104} mood={mood} />
      <Text style={[type.h2, styles.stateTitle]}>{title}</Text>
      {message ? <Text style={[type.small, styles.stateMessage]}>{message}</Text> : null}
      {action ? <View style={styles.stateAction}>{action}</View> : null}
    </View>
  );
}

export function ErrorState({ message, onRetry, title = 'Ups, ada kendala' }) {
  return (
    <View style={styles.state}>
      <Mascot size={96} mood="sad" />
      <Text style={[type.h2, styles.stateTitle]}>{title}</Text>
      <Text style={[type.small, styles.stateMessage]}>{message}</Text>
      {onRetry ? (
        <View style={styles.stateAction}>
          <Button title="Coba lagi" variant="secondary" icon="refresh" onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
}

// -----------------------------------------------------------------------------
// Tab bar mengambang (dipakai di mode anak dan orang tua)
// -----------------------------------------------------------------------------
// expo-router 58 memberi emitter dan navigateToTab ke tab bar kustom (bukan navigation).
// navigation tetap didukung sebagai cadangan untuk versi lama.
export function FloatingTabBar({ state, descriptors, emitter, navigateToTab, navigation, tone = 'primary' }) {
  const insets = useSafeAreaInsets();
  const t = toneOf(tone);
  return (
    <View style={[styles.tabWrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const color = focused ? t.on : colors.textFaint;
          const onPress = () => {
            const source = emitter || navigation;
            const event = source ? source.emit({ type: 'tabPress', target: route.key, canPreventDefault: true }) : {};
            if (focused || event.defaultPrevented) return;
            if (navigateToTab) navigateToTab(route.key);
            else if (navigation) navigation.navigate(route.name);
          };
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={options.title}
              style={[styles.tabItem, focused && { backgroundColor: t.main, borderBottomColor: t.dark }, focused && styles.tabItemActive]}
            >
              {options.tabBarIcon ? options.tabBarIcon({ focused, color, size: 22 }) : null}
              <Text style={[styles.tabLabel, { color }]}>{options.title}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// -----------------------------------------------------------------------------
const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  centerV: { justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  center: { textAlign: 'center' },
  muted: { color: colors.textMuted },
  disabled: { opacity: 0.5 },
  screenContent: { paddingHorizontal: spacing.md + 4, paddingTop: spacing.md, paddingBottom: spacing.xl },
  footer: {
    paddingHorizontal: spacing.md + 4,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  hero: {
    paddingHorizontal: spacing.md + 4,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: 'hidden',
  },
  heroPaper: { borderWidth: 1.5, borderTopWidth: 0, borderColor: colors.border },
  heroDots: { position: 'absolute', top: 0, right: 0 },
  heroArt: { position: 'absolute', right: 6, bottom: -6 },
  heroOverlap: { paddingBottom: 64 },
  heroArtOverlap: { bottom: 40 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start' },
  heroRight: { marginLeft: spacing.sm },
  eyebrow: { ...type.caption, textTransform: 'uppercase', marginBottom: 2 },
  heroTitle: { ...type.h1, fontSize: 28, lineHeight: 34 },
  heroTitleWithArt: { maxWidth: '64%' },
  heroSubtitle: { ...type.small, marginTop: 4, opacity: 0.92 },

  caption: { textTransform: 'uppercase' },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.sm + 4,
  },
  cardRaised: { borderWidth: 1.5, borderColor: colors.border, ...shadow.md },
  cardFlat: { backgroundColor: colors.surfaceWarm },
  cardOutline: { backgroundColor: 'transparent', borderWidth: 2, borderStyle: 'dashed', borderColor: colors.borderStrong },
  cardPressed: { transform: [{ scale: 0.98 }] },
  tape: { position: 'absolute', top: -9, alignSelf: 'center', width: 70, height: 20, borderRadius: 3, zIndex: 2 },
  clip: { position: 'absolute', top: -16, left: 18, zIndex: 3 },
  layered: { marginBottom: spacing.sm + 4 },
  slab: { position: 'absolute', borderRadius: radius.lg, borderWidth: 2, borderBottomWidth: 5 },
  ribbon: { alignSelf: 'flex-start', justifyContent: 'center', alignItems: 'center' },
  ribbonSvg: { position: 'absolute', top: -2, left: -2 },
  ribbonText: { fontFamily: fonts.display, letterSpacing: 0.3 },
  sectionRibbon: { marginLeft: -2 },

  button: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.md + 4 },
  buttonSecondary: { borderWidth: 2, borderColor: colors.border, borderBottomColor: colors.borderStrong },
  buttonText: { fontFamily: fonts.heading, fontSize: 18, letterSpacing: 0.2 },
  buttonTextSm: { fontSize: 15 },
  buttonIcon: { marginRight: spacing.sm },
  buttonIconRight: { marginLeft: spacing.sm },
  iconButton: { alignItems: 'center', justifyContent: 'center', borderBottomWidth: ledge.sm },

  field: { marginBottom: spacing.md },
  label: { ...type.smallStrong, color: colors.text, marginBottom: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  inputFocused: { borderColor: colors.primary, boxShadow: '0px 0px 0px 4px rgba(44, 156, 246, 0.16)' },
  inputError: { borderColor: colors.danger },
  inputIcon: { marginRight: spacing.sm },
  input: { flex: 1, minHeight: 52, ...type.body, color: colors.text, outlineStyle: 'none' },
  errorRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  errorText: { ...type.small, fontSize: 13, color: colors.danger, marginLeft: 4, flex: 1 },
  hint: { ...type.small, fontSize: 13, color: colors.textMuted, marginTop: 6 },

  pinRow: { flexDirection: 'row', gap: 8 },
  pinBox: {
    flex: 1,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    borderBottomWidth: 4,
    borderBottomColor: colors.borderStrong,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinBoxFilled: { backgroundColor: palette.blueSoft, borderColor: palette.blueMist, borderBottomColor: palette.blueMist },
  pinBoxActive: { borderColor: colors.primary, borderBottomColor: colors.primaryDark },
  pinDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.primary },
  pinOptional: { fontFamily: fonts.display, fontSize: 18, color: colors.textFaint },
  pinHidden: { position: 'absolute', width: '100%', height: '100%', opacity: 0 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.border,
    borderBottomWidth: 4,
    borderBottomColor: colors.borderStrong,
    backgroundColor: colors.surface,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  chipIcon: { marginRight: 6 },
  chipText: { ...type.smallStrong, fontSize: 15, color: colors.text },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start' },
  checkBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
    marginTop: 1,
    backgroundColor: colors.surface,
  },

  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillIcon: { marginRight: 4 },
  pillText: { fontFamily: fonts.bodyBold, fontSize: 13 },
  iconBadge: { alignItems: 'center', justifyContent: 'center' },
  banner: { flexDirection: 'row', alignItems: 'flex-start', borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  bannerText: { ...type.small, color: colors.text, marginLeft: spacing.sm, flex: 1 },

  track: { backgroundColor: colors.lockedSoft, overflow: 'hidden' },
  fill: { height: '100%' },
  fillShine: { height: '32%', marginHorizontal: 6, marginTop: 3, backgroundColor: 'rgba(255,255,255,0.45)' },
  segments: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, backgroundColor: colors.lockedSoft },
  levelRow: { flexDirection: 'row', alignItems: 'center' },
  levelChip: { borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 3, borderBottomWidth: 3, marginRight: spacing.sm },
  levelChipText: { fontFamily: fonts.display, fontSize: 14 },
  levelNumbers: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.textMuted, marginLeft: spacing.sm, minWidth: 44, textAlign: 'right' },

  stat: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: spacing.sm + 6,
    paddingHorizontal: spacing.xs,
    borderWidth: 1.5,
    borderColor: colors.border,
    ...shadow.md,
  },
  statValue: { ...type.number, fontSize: 22, color: colors.text, marginTop: 6 },
  statLabel: { ...type.small, fontSize: 12, color: colors.textMuted },

  sectionRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.lg, marginBottom: spacing.sm + 2 },
  sectionIcon: { marginRight: spacing.sm },
  section: { ...type.h2, fontSize: 20, color: colors.text, flex: 1 },
  sectionAction: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.primary },

  listRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm + 4 },
  listDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  listTitle: { ...type.bodyStrong, fontSize: 15, color: colors.text },
  listSubtitle: { ...type.small, fontSize: 13, color: colors.textMuted },

  bubble: { borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 2 },
  bubbleBorder: { borderWidth: 2, borderColor: colors.border },
  bubbleTail: { position: 'absolute', width: 14, height: 14, transform: [{ rotate: '45deg' }] },
  bubbleTailBorder: { borderColor: colors.border },
  tailLeft: { left: -8, top: 16, borderLeftWidth: 2, borderBottomWidth: 2 },
  tailRight: { right: -8, top: 16, borderRightWidth: 2, borderTopWidth: 2 },
  tailBottom: { bottom: -8, alignSelf: 'center', borderRightWidth: 2, borderBottomWidth: 2 },
  bubbleText: { ...type.smallStrong, color: colors.text },

  state: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xl, paddingHorizontal: spacing.md, minHeight: 280 },
  stateLabel: { color: colors.textMuted, marginTop: spacing.sm },
  stateTitle: { color: colors.text, marginTop: spacing.sm, textAlign: 'center' },
  stateMessage: { color: colors.textMuted, marginTop: spacing.xs, textAlign: 'center', maxWidth: 300 },
  stateAction: { marginTop: spacing.md, alignSelf: 'stretch' },

  tabWrap: { backgroundColor: colors.background, paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 26,
    padding: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    ...shadow.lg,
  },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 7, borderRadius: 20 },
  tabItemActive: { borderBottomWidth: 3 },
  tabLabel: { fontFamily: fonts.bodyBold, fontSize: 12, marginTop: 2 },
});
