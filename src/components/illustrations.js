// =============================================================================
// Ilustrasi LiterasiGizi (semua digambar sendiri dengan react-native-svg).
// Gaya: stiker. Garis tinta tebal, isi warna rata, tepi putih, sedikit miring.
// =============================================================================
import Svg, { Circle, Defs, Ellipse, G, Line, Path, Pattern, Polygon, Rect } from 'react-native-svg';
import { palette, topicTone } from '../theme';

const INK = palette.ink;
const STROKE = 3;

// -----------------------------------------------------------------------------
// Jeru: jeruk yang wajahnya seperti irisan jeruk, dibingkai kulitnya sendiri.
// Ciri khas: wajah berpola ruas jeruk, ikal kulit di kepala, daun miring,
// syal petualang biru, dan sepatu biru. mood: happy | wow | think | sad | party | wave | hungry | sick
// peek: hanya kepala dan tangan, untuk "mengintip" dari balik kartu.
// -----------------------------------------------------------------------------
const FACE = { cx: 60, cy: 80, rx: 32, ry: 27 };

function SegmentRing() {
  const lines = [];
  for (let i = 0; i < 10; i += 1) {
    const a = (Math.PI * 2 * i) / 10 + Math.PI / 10;
    const c = Math.cos(a);
    const s = Math.sin(a);
    lines.push(
      <Line
        key={i}
        x1={FACE.cx + (FACE.rx - 3.5) * c}
        y1={FACE.cy + (FACE.ry - 3.5) * s}
        x2={FACE.cx + (FACE.rx - 9) * c}
        y2={FACE.cy + (FACE.ry - 8) * s}
        stroke="#F5BE74"
        strokeWidth="2"
        strokeLinecap="round"
      />
    );
  }
  return <G>{lines}</G>;
}

const EYES = {
  happy: (
    <G>
      <Ellipse cx="49" cy="76" rx="4.6" ry="6" fill={INK} />
      <Ellipse cx="71" cy="76" rx="4.6" ry="6" fill={INK} />
      <Circle cx="50.6" cy="73.6" r="1.7" fill="#fff" />
      <Circle cx="72.6" cy="73.6" r="1.7" fill="#fff" />
    </G>
  ),
  wave: (
    <G>
      <Ellipse cx="49" cy="76" rx="4.6" ry="6" fill={INK} />
      <Path d="M65 77 Q71 71 77 77" stroke={INK} strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <Circle cx="50.6" cy="73.6" r="1.7" fill="#fff" />
    </G>
  ),
  wow: (
    <G>
      <Circle cx="48" cy="75" r="6.3" fill={INK} />
      <Circle cx="72" cy="75" r="6.3" fill={INK} />
      <Circle cx="50.2" cy="72.6" r="2.3" fill="#fff" />
      <Circle cx="74.2" cy="72.6" r="2.3" fill="#fff" />
    </G>
  ),
  think: (
    <G>
      <Ellipse cx="51" cy="74" rx="4.2" ry="5.6" fill={INK} />
      <Ellipse cx="73" cy="74" rx="4.2" ry="5.6" fill={INK} />
      <Circle cx="52.6" cy="71.6" r="1.6" fill="#fff" />
      <Circle cx="74.6" cy="71.6" r="1.6" fill="#fff" />
      <Path d="M66 64 Q72 61 78 64" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </G>
  ),
  sad: (
    <G>
      <Ellipse cx="49" cy="78" rx="4.4" ry="5.2" fill={INK} />
      <Ellipse cx="71" cy="78" rx="4.4" ry="5.2" fill={INK} />
      <Path d="M41 68 L52 71" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
      <Path d="M79 68 L68 71" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
    </G>
  ),
  party: (
    <G>
      <Path d="M43 77 Q49 70 55 77" stroke={INK} strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <Path d="M65 77 Q71 70 77 77" stroke={INK} strokeWidth="3.4" fill="none" strokeLinecap="round" />
    </G>
  ),
  hungry: (
    <G>
      <Ellipse cx="49" cy="75" rx="5" ry="6.2" fill={INK} />
      <Ellipse cx="71" cy="75" rx="5" ry="6.2" fill={INK} />
      <Circle cx="50.4" cy="71.8" r="2.2" fill="#fff" />
      <Circle cx="72.4" cy="71.8" r="2.2" fill="#fff" />
      <Path d="M42 66 Q48 63 54 66" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <Path d="M66 66 Q72 63 78 66" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </G>
  ),
  sick: (
    <G>
      <Path d="M43 76 Q49 80 55 76" stroke={INK} strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <Path d="M65 76 Q71 80 77 76" stroke={INK} strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <Path d="M42 69 L53 72" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <Path d="M78 69 L67 72" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    </G>
  ),
};

const MOUTHS = {
  happy: <Path d="M52 88 Q60 96 68 88" stroke={INK} strokeWidth="3.2" fill="none" strokeLinecap="round" />,
  wave: <Path d="M52 88 Q60 96 68 88" stroke={INK} strokeWidth="3.2" fill="none" strokeLinecap="round" />,
  wow: <Ellipse cx="60" cy="91" rx="5" ry="6" fill={INK} />,
  think: <Path d="M54 91 Q57 88 60 91 Q63 94 66 91" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />,
  sad: <Path d="M53 94 Q60 88 67 94" stroke={INK} strokeWidth="3.2" fill="none" strokeLinecap="round" />,
  hungry: (
    <G>
      <Ellipse cx="60" cy="91" rx="6" ry="5" fill={INK} />
      <Path d="M64 95 Q66 101 64.5 103 Q62.5 101 64 95 Z" fill="#8FD3FF" stroke={INK} strokeWidth="1.2" />
    </G>
  ),
  sick: <Path d="M51 92 Q54.5 89 58 92 Q61.5 95 65 92 Q67 90.5 69 92" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />,
  party: (
    <G>
      <Path d="M50 86 Q60 102 70 86 Z" fill={INK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <Path d="M55 93.5 Q60 98 65 93.5 Q60 90.5 55 93.5 Z" fill={palette.berry} />
    </G>
  ),
};

const ARM_DOWN_L = 'M22 86 C11 88 9 99 17 102 C23 104 27 98 26 92';
const ARM_DOWN_R = 'M98 86 C109 88 111 99 103 102 C97 104 93 98 94 92';
const ARM_UP_L = 'M24 76 C14 66 7 57 11 51 C15 46 21 51 23 57 C25 63 27 69 28 73';
const ARM_UP_R = 'M96 76 C106 66 113 57 109 51 C105 46 99 51 97 57 C95 63 93 69 92 73';

function Arms({ mood }) {
  const left = mood === 'party' ? ARM_UP_L : ARM_DOWN_L;
  const right = mood === 'party' || mood === 'wave' ? ARM_UP_R : ARM_DOWN_R;
  return (
    <G>
      <Path d={left} fill={palette.jeru} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" strokeLinecap="round" />
      <Path d={right} fill={palette.jeru} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" strokeLinecap="round" />
      {mood === 'wave' ? (
        <G stroke={INK} strokeWidth="2.4" strokeLinecap="round">
          <Path d="M113 40 L117 35" />
          <Path d="M117 49 L122 47" />
        </G>
      ) : null}
    </G>
  );
}

function JeruHead({ mood }) {
  return (
    <G>
      {/* ikal kulit dan daun */}
      <Path d="M60 30 C57 20 63 13 70 16 C76 19 73 27 66 25" stroke={palette.jeruDark} strokeWidth="4.2" fill="none" strokeLinecap="round" />
      <Path d="M64 23 C70 9 88 9 92 16 C84 26 71 28 64 23 Z" fill={palette.leaf} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <Path d="M68 22 C75 18 82 16 88 16" stroke={palette.leafDark} strokeWidth="1.8" strokeLinecap="round" fill="none" />
      {/* badan berkulit jeruk */}
      <Path
        d="M60 28 C90 28 106 52 106 80 C106 106 86 120 60 120 C34 120 14 106 14 80 C14 52 30 28 60 28 Z"
        fill={palette.jeru}
        stroke={INK}
        strokeWidth={STROKE}
      />
      <Path d="M27 62 C31 48 41 39 52 36" stroke="#FFC28E" strokeWidth="5" strokeLinecap="round" fill="none" />
      <G fill={palette.jeruDark} opacity="0.5">
        <Circle cx="25" cy="94" r="1.7" />
        <Circle cx="30" cy="103" r="1.4" />
        <Circle cx="95" cy="97" r="1.7" />
        <Circle cx="99" cy="88" r="1.4" />
        <Circle cx="88" cy="108" r="1.5" />
        <Circle cx="84" cy="42" r="1.4" />
      </G>
      {/* wajah irisan jeruk */}
      <Ellipse cx={FACE.cx} cy={FACE.cy} rx={FACE.rx} ry={FACE.ry} fill="#FFE5B8" stroke={palette.jeruDark} strokeWidth="2.6" />
      <Ellipse cx={FACE.cx} cy={FACE.cy} rx={FACE.rx - 3} ry={FACE.ry - 3} fill="none" stroke="#FFF6E4" strokeWidth="2" />
      <SegmentRing />
      <Ellipse cx="39" cy="88" rx="6" ry="3.8" fill={palette.berry} opacity="0.5" />
      <Ellipse cx="81" cy="88" rx="6" ry="3.8" fill={palette.berry} opacity="0.5" />
      {mood === 'sick' ? <Ellipse cx={FACE.cx} cy={FACE.cy} rx={FACE.rx - 4} ry={FACE.ry - 4} fill="#B9E3A0" opacity="0.55" /> : null}
      {EYES[mood] || EYES.happy}
    </G>
  );
}

export function Mascot({ size = 120, mood = 'happy', peek = false }) {
  if (peek) {
    return (
      <Svg width={size} height={size * (92 / 120)} viewBox="0 -6 120 92">
        <G transform="translate(0 -12)">
          <JeruHead mood={mood} />
        </G>
        <G fill={palette.jeru} stroke={INK} strokeWidth={STROKE}>
          <Ellipse cx="38" cy="83" rx="10" ry="6.5" />
          <Ellipse cx="82" cy="83" rx="10" ry="6.5" />
        </G>
        <G stroke={INK} strokeWidth="2" strokeLinecap="round">
          <Path d="M35 79 L35 84" />
          <Path d="M41 79 L41 84" />
          <Path d="M79 79 L79 84" />
          <Path d="M85 79 L85 84" />
        </G>
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size * (130 / 120)} viewBox="0 0 120 130">
      <Ellipse cx="60" cy="125" rx="30" ry="4" fill={INK} opacity="0.1" />
      {mood === 'party' ? (
        <G>
          <Rect x="6" y="30" width="7" height="7" rx="1.5" fill={palette.sun} transform="rotate(20 9 33)" />
          <Rect x="104" y="24" width="7" height="7" rx="1.5" fill={palette.berry} transform="rotate(-15 107 27)" />
          <Circle cx="18" cy="18" r="3.5" fill={palette.sky} />
          <Circle cx="100" cy="10" r="3" fill={palette.leaf} />
        </G>
      ) : null}
      {mood === 'think' ? (
        <G fill="#fff" stroke={INK} strokeWidth="2">
          <Circle cx="98" cy="32" r="3" />
          <Circle cx="106" cy="20" r="5" />
        </G>
      ) : null}
      {/* sepatu */}
      <G stroke={INK} strokeWidth={STROKE}>
        <Ellipse cx="45" cy="118" rx="12" ry="7" fill={palette.blue} />
        <Ellipse cx="75" cy="118" rx="12" ry="7" fill={palette.blue} />
      </G>
      <Path d="M38 115 Q43 112 48 113" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.6" fill="none" />
      <Path d="M68 115 Q73 112 78 113" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.6" fill="none" />
      <JeruHead mood={mood} />
      {/* syal petualang biru */}
      <Path d="M17 99 Q60 120 103 99 L104 107 Q60 128 16 107 Z" fill={palette.blue} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <Path d="M86 108 L97 122 L89 124 Z" fill={palette.blueDark} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <Path d="M90 106 L104 116 L97 119 Z" fill={palette.blue} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <Circle cx="88" cy="107" r="3.6" fill={palette.blue} stroke={INK} strokeWidth="2.2" />
      <Path d="M30 106 Q45 113 60 113" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.45" fill="none" />
      <Arms mood={mood} />
      {MOUTHS[mood] || MOUTHS.happy}
      {mood === 'sick' ? (
        <G>
          <Path d="M88 52 Q92 59 88 62 Q84 59 88 52 Z" fill="#8FD3FF" stroke={INK} strokeWidth="1.8" />
          <G transform="rotate(-28 68 93)">
            <Rect x="66" y="92" width="26" height="5" rx="2.5" fill="#fff" stroke={INK} strokeWidth="1.8" />
            <Circle cx="92" cy="94.5" r="3.6" fill={palette.danger} stroke={INK} strokeWidth="1.8" />
          </G>
        </G>
      ) : null}
      {mood === 'hungry' ? (
        <G stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none">
          <Path d="M6 66 Q10 62 6 58 Q2 54 6 50" />
          <Path d="M114 66 Q110 62 114 58 Q118 54 114 50" />
        </G>
      ) : null}
    </Svg>
  );
}

// -----------------------------------------------------------------------------
// Stiker topik modul. Bentuk potongan stiker dengan tepi putih dan bayangan.
// -----------------------------------------------------------------------------
function TinyFace({ x, y, scale = 1 }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      <Circle cx="-5" cy="0" r="2.1" fill={INK} />
      <Circle cx="5" cy="0" r="2.1" fill={INK} />
      <Path d="M-3.5 4.5 Q0 7.5 3.5 4.5" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </G>
  );
}

const STICKER_ART = {
  // Isi Piringku: piring dengan empat kelompok makanan.
  jajanan: (
    <G>
      <Ellipse cx="50" cy="54" rx="31" ry="29" fill="#fff" stroke={INK} strokeWidth={STROKE} />
      <Path d="M50 54 L50 31 A23 23 0 0 1 73 54 Z" fill={palette.leaf} />
      <Path d="M50 54 L73 54 A23 23 0 0 1 50 77 Z" fill={palette.jeru} />
      <Path d="M50 54 L50 77 A23 23 0 0 1 27 54 Z" fill="#FFF3D6" />
      <Path d="M50 54 L27 54 A23 23 0 0 1 50 31 Z" fill="#FF7A7A" />
      <Circle cx="50" cy="54" r="23" fill="none" stroke={INK} strokeWidth="2.4" />
      <Path d="M50 31 L50 77 M27 54 L73 54" stroke={INK} strokeWidth="2" />
      <G fill="#fff" stroke={INK} strokeWidth="1.3">
        <Circle cx="38" cy="64" r="2.2" />
        <Circle cx="43" cy="69" r="2.2" />
        <Circle cx="36" cy="70" r="2.2" />
      </G>
    </G>
  ),
  // Wortel dan apel
  'sayur-buah': (
    <G>
      <Path d="M30 30 C26 20 33 17 36 26 C38 17 46 17 42 28 C49 23 53 29 44 32 Z" fill={palette.leaf} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <Path d="M24 36 C31 29 47 29 50 36 C50 51 42 69 37 78 C32 69 23 51 24 36 Z" fill={palette.jeru} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <Path d="M30 50 L35 49 M40 60 L44 58" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <Circle cx="66" cy="60" r="17" fill="#FF6060" stroke={INK} strokeWidth={STROKE} />
      <Path d="M66 43 C66 38 68 35 71 34" stroke={INK} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <Path d="M68 40 C72 34 80 35 81 39 C77 43 71 44 68 40 Z" fill={palette.leaf} stroke={INK} strokeWidth="2" />
      <Path d="M57 54 Q59 49 63 48" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.8" />
      <TinyFace x={67} y={63} scale={0.9} />
    </G>
  ),
  // Telur mata sapi dan ikan kecil
  protein: (
    <G>
      <Path d="M18 52 C15 38 29 30 40 33 C53 27 65 37 60 51 C66 63 53 75 39 71 C25 77 13 65 18 52 Z" fill="#fff" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <Circle cx="39" cy="52" r="12" fill={palette.sun} stroke={INK} strokeWidth={STROKE} />
      <TinyFace x={39} y={53} scale={0.8} />
      <Path d="M58 72 C64 62 78 62 84 70 C78 78 64 80 58 72 Z" fill={palette.sky} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <Path d="M84 70 L92 64 L91 77 Z" fill={palette.sky} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <Circle cx="66" cy="69" r="1.8" fill={INK} />
    </G>
  ),
  // Gelas air dengan tetes
  'air-putih': (
    <G>
      <Path d="M30 30 L70 30 L65 80 C64.5 83 62 85 59 85 L41 85 C38 85 35.5 83 35 80 Z" fill="#fff" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <Path d="M33 48 L67 48 L65 80 C64.5 83 62 85 59 85 L41 85 C38 85 35.5 83 35 80 Z" fill={palette.sky} />
      <Path d="M33 48 Q41 44 50 48 T67 48" stroke={INK} strokeWidth="2.2" fill="none" />
      <Path d="M30 30 L70 30 L65 80 C64.5 83 62 85 59 85 L41 85 C38 85 35.5 83 35 80 Z" fill="none" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <Circle cx="44" cy="62" r="2.4" fill="#fff" opacity="0.8" />
      <Circle cx="56" cy="72" r="1.8" fill="#fff" opacity="0.8" />
      <TinyFace x={50} y={66} scale={0.85} />
      <Path d="M77 18 C81 25 85 29 85 34 C85 38 82 41 78 41 C74 41 71 38 71 34 C71 29 74 25 77 18 Z" fill={palette.sky} stroke={INK} strokeWidth="2.4" />
    </G>
  ),
  // Gelas minuman manis dengan sedotan dan gula batu
  'minuman-manis': (
    <G>
      <Path d="M56 28 L63 12 L72 13" stroke={INK} strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M28 28 L70 28 L64 80 C63.5 83 61 85 58 85 L40 85 C37 85 34.5 83 34 80 Z" fill={palette.berry} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <Rect x="25" y="24" width="48" height="8" rx="4" fill="#fff" stroke={INK} strokeWidth="2.6" />
      <Path d="M33 44 L65 44" stroke="#fff" strokeWidth="3" opacity="0.7" />
      <TinyFace x={49} y={62} />
      <Rect x="70" y="58" width="15" height="15" rx="3" fill="#fff" stroke={INK} strokeWidth="2.4" transform="rotate(12 77 65)" />
      <Rect x="74" y="74" width="12" height="12" rx="3" fill="#fff" stroke={INK} strokeWidth="2.2" transform="rotate(-10 80 80)" />
    </G>
  ),
  // Label informasi nilai gizi dan kaca pembesar
  'label-gizi': (
    <G>
      <Rect x="20" y="18" width="46" height="62" rx="6" fill="#fff" stroke={INK} strokeWidth={STROKE} />
      <Rect x="20" y="18" width="46" height="13" rx="6" fill={palette.blue} stroke={INK} strokeWidth={STROKE} />
      <Path d="M27 40 L59 40 M27 48 L52 48 M27 56 L59 56 M27 64 L46 64" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <Circle cx="66" cy="62" r="13" fill={palette.skySoft} stroke={INK} strokeWidth={STROKE} />
      <Path d="M60 57 Q63 53 68 53" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <Path d="M75 72 L86 83" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    </G>
  ),
};

export function TopicSticker({ topic, size = 64, locked, tilt = 0 }) {
  const tone = topicTone(topic);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={tilt ? { transform: [{ rotate: `${tilt}deg` }] } : null}>
      <Rect x="7" y="10" width="86" height="86" rx="26" fill={INK} opacity="0.12" />
      <Rect x="5" y="5" width="88" height="88" rx="26" fill="#fff" />
      <Rect x="10" y="10" width="78" height="78" rx="21" fill={locked ? palette.lockedSoft : tone.soft} />
      <G opacity={locked ? 0.35 : 1}>{STICKER_ART[topic] || STICKER_ART.jajanan}</G>
    </Svg>
  );
}

// -----------------------------------------------------------------------------
// Avatar anak: teman buah. Varian dipilih dari nama supaya selalu sama.
// -----------------------------------------------------------------------------
const FRIENDS = [
  { body: '#FF6060', top: 'leaf' },
  { body: palette.sky, top: 'star' },
  { body: palette.leaf, top: 'sprout' },
  { body: palette.sun, top: 'leaf' },
  { body: palette.berry, top: 'sprout' },
  { body: palette.blue, top: 'star' },
];

export function KidAvatar({ name = '?', size = 52 }) {
  const code = [...String(name)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const friend = FRIENDS[code % FRIENDS.length];
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx="32" cy="33" r="30" fill="#fff" />
      <Circle cx="32" cy="35" r="22" fill={friend.body} stroke={INK} strokeWidth="2.6" />
      {friend.top === 'leaf' ? (
        <Path d="M32 14 C34 6 44 5 47 9 C42 15 36 17 32 14 Z" fill={palette.leaf} stroke={INK} strokeWidth="2" />
      ) : friend.top === 'star' ? (
        <Polygon points="32,5 35,11 42,12 37,16 38,23 32,19 26,23 27,16 22,12 29,11" fill={palette.sun} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      ) : (
        <G>
          <Path d="M32 14 L32 8" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <Path d="M32 9 C28 3 21 5 22 9 C25 12 30 12 32 9 Z M32 9 C36 3 43 5 42 9 C39 12 34 12 32 9 Z" fill={palette.leaf} stroke={INK} strokeWidth="1.8" />
        </G>
      )}
      <Circle cx="25" cy="34" r="2.7" fill={INK} />
      <Circle cx="39" cy="34" r="2.7" fill={INK} />
      <Circle cx="26" cy="33" r="0.9" fill="#fff" />
      <Circle cx="40" cy="33" r="0.9" fill="#fff" />
      <Path d="M27 41 Q32 45.5 37 41" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <Ellipse cx="20" cy="40" rx="3.4" ry="2.1" fill="#fff" opacity="0.45" />
      <Ellipse cx="44" cy="40" rx="3.4" ry="2.1" fill="#fff" opacity="0.45" />
    </Svg>
  );
}
// Nama lama tetap tersedia.
export const FruitAvatar = KidAvatar;

// -----------------------------------------------------------------------------
// Medali lencana (roset bergerigi). Ikon digambar di atasnya oleh komponen UI.
// -----------------------------------------------------------------------------
function rosettePoints(cx, cy, outer, inner, n) {
  const pts = [];
  for (let i = 0; i < n * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / n - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

export function Rosette({ size = 64, color = palette.sun, dark = palette.sunDark, locked }) {
  const fill = locked ? palette.lockedSoft : color;
  const edge = locked ? palette.locked : dark;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Polygon points={rosettePoints(50, 53, 46, 39, 14)} fill={edge} />
      <Polygon points={rosettePoints(50, 50, 46, 39, 14)} fill={fill} stroke={locked ? palette.locked : INK} strokeWidth="2.6" strokeLinejoin="round" />
      <Circle cx="50" cy="50" r="28" fill={locked ? '#fff' : '#fff'} stroke={locked ? palette.locked : INK} strokeWidth="2.6" opacity={locked ? 0.7 : 1} />
    </Svg>
  );
}

// -----------------------------------------------------------------------------
// Dekorasi
// -----------------------------------------------------------------------------
export function Sparkle({ size = 18, color = palette.sun }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 1 C13 8 16 11 23 12 C16 13 13 16 12 23 C11 16 8 13 1 12 C8 11 11 8 12 1 Z" fill={color} />
    </Svg>
  );
}

// Pola titik halftone yang memudar, dipakai di header berwarna.
export function Halftone({ width = 220, height = 140, color = '#fff', opacity = 0.16, gap = 14 }) {
  const dots = [];
  for (let y = 0; y <= height; y += gap) {
    for (let x = 0; x <= width; x += gap) {
      const fade = 1 - (x / width) * 0.85;
      const r = Math.max(0.6, 2.6 * fade * (1 - (y / height) * 0.4));
      dots.push(<Circle key={`${x}-${y}`} cx={x + ((y / gap) % 2 ? gap / 2 : 0)} cy={y} r={r} />);
    }
  }
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <G fill={color} opacity={opacity}>{dots}</G>
    </Svg>
  );
}

// Sinar matahari untuk layar hasil kuis.
export function Sunburst({ size = 360, color = '#fff', opacity = 0.35, rays = 16 }) {
  const half = size / 2;
  const items = [];
  for (let i = 0; i < rays; i += 1) {
    const a1 = (Math.PI * 2 * i) / rays;
    const a2 = a1 + Math.PI / rays;
    items.push(
      <Path
        key={i}
        d={`M${half} ${half} L${half + half * 1.5 * Math.cos(a1)} ${half + half * 1.5 * Math.sin(a1)} L${half + half * 1.5 * Math.cos(a2)} ${half + half * 1.5 * Math.sin(a2)} Z`}
      />
    );
  }
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <G fill={color} opacity={opacity}>{items}</G>
    </Svg>
  );
}

export function Cloud({ width = 90, color = '#fff' }) {
  return (
    <Svg width={width} height={width * 0.55} viewBox="0 0 100 55">
      <Path d="M18 50 C6 50 3 36 13 32 C11 18 28 12 36 22 C40 8 62 6 66 22 C76 14 92 22 88 36 C98 38 96 50 86 50 Z" fill={color} />
    </Svg>
  );
}

// Elemen pemandangan untuk peta belajar.
export function Tree({ size = 40 }) {
  return (
    <Svg width={size} height={size * 1.2} viewBox="0 0 50 60">
      <Rect x="22" y="38" width="6" height="16" rx="3" fill="#B98552" stroke={INK} strokeWidth="2" />
      <Circle cx="25" cy="26" r="17" fill={palette.leaf} stroke={INK} strokeWidth="2.4" />
      <Circle cx="19" cy="21" r="4" fill="#fff" opacity="0.35" />
      <Circle cx="30" cy="31" r="2.2" fill="#FF6060" />
      <Circle cx="18" cy="32" r="2.2" fill="#FF6060" />
    </Svg>
  );
}

export function Bush({ size = 46, color = palette.meadowDark }) {
  return (
    <Svg width={size} height={size * 0.5} viewBox="0 0 60 30">
      <Path d="M4 28 C0 18 10 12 16 16 C18 6 32 4 36 14 C42 8 56 12 54 28 Z" fill={color} />
    </Svg>
  );
}

export function Flower({ size = 16, color = palette.berry }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <G fill={color}>
        <Circle cx="10" cy="5" r="4" />
        <Circle cx="15" cy="10" r="4" />
        <Circle cx="10" cy="15" r="4" />
        <Circle cx="5" cy="10" r="4" />
      </G>
      <Circle cx="10" cy="10" r="3" fill={palette.sun} />
    </Svg>
  );
}

export function Trophy({ size = 56, locked }) {
  const fill = locked ? palette.locked : palette.sun;
  return (
    <Svg width={size} height={size} viewBox="0 0 60 60">
      <Path d="M18 10 L42 10 L40 30 C39 37 34 41 30 41 C26 41 21 37 20 30 Z" fill={fill} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <Path d="M18 15 C8 15 8 28 20 29 M42 15 C52 15 52 28 40 29" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <Rect x="26" y="41" width="8" height="7" fill={fill} stroke={INK} strokeWidth="2.4" />
      <Rect x="18" y="48" width="24" height="7" rx="2" fill={locked ? palette.lockedDark : palette.blue} stroke={INK} strokeWidth="2.4" />
      <Path d="M25 16 L25 26" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
    </Svg>
  );
}

// Bintang stiker bergaris tinta (aksen ceria).
export function StarSticker({ size = 32, color = palette.sun, rotate = 0 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" style={rotate ? { transform: [{ rotate: `${rotate}deg` }] } : null}>
      <Polygon points={rosettePoints(20, 21, 17, 7.5, 5)} fill="#fff" />
      <Polygon points={rosettePoints(20, 21, 14, 6, 5)} fill={color} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <Path d="M15 15 L17 13" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    </Svg>
  );
}

// Penjepit kertas untuk kartu bergaya arsip.
export function PaperClip({ size = 26, color = palette.lockedDark }) {
  return (
    <Svg width={size} height={size * 2.2} viewBox="0 0 20 44">
      <Path
        d="M7 14 L7 34 C7 38 13 38 13 34 L13 8 C13 2 4 2 4 8 L4 32 C4 41 16 41 16 32 L16 14"
        stroke={color}
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
}

// Latar berpola untuk area besar: titik-titik atau tanda tambah.
export function PatternBg({ type = 'dots', color = '#fff', opacity = 0.18, gap = 26, id = 'pat' }) {
  return (
    <Svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }} pointerEvents="none">
      <Defs>
        <Pattern id={id} x="0" y="0" width={gap} height={gap} patternUnits="userSpaceOnUse">
          {type === 'grid' ? (
            <Path d={`M0 0 L${gap} 0 M0 0 L0 ${gap}`} stroke={color} strokeWidth="1.5" />
          ) : type === 'plus' ? (
            <Path d={`M${gap / 2} ${gap / 2 - 4} L${gap / 2} ${gap / 2 + 4} M${gap / 2 - 4} ${gap / 2} L${gap / 2 + 4} ${gap / 2}`} stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          ) : (
            <G>
              <Circle cx={gap / 4} cy={gap / 4} r={gap / 9} fill={color} />
              <Circle cx={(gap * 3) / 4} cy={(gap * 3) / 4} r={gap / 9} fill={color} />
            </G>
          )}
        </Pattern>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} opacity={opacity} />
    </Svg>
  );
}
