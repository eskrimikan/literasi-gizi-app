import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Pattern, Polygon, Rect, Stop } from 'react-native-svg';
import { AVATARS, BACKGROUNDS } from '../services/cosmetics';
import { palette } from '../theme';

// Ilustrasi hadiah lencana: avatar profil, latar ruang Jeru, dan meja makan.
// Semua digambar dengan react-native-svg supaya tajam di layar mana pun.

const INK = palette.ink;

function Face({ cy = 36, dx = 7 }) {
  return (
    <G>
      <Circle cx={32 - dx} cy={cy} r="2.7" fill={INK} />
      <Circle cx={32 + dx} cy={cy} r="2.7" fill={INK} />
      <Circle cx={33 - dx} cy={cy - 1} r="0.9" fill="#fff" />
      <Circle cx={33 + dx} cy={cy - 1} r="0.9" fill="#fff" />
      <Path d={`M${27} ${cy + 6} Q32 ${cy + 10.5} ${37} ${cy + 6}`} stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <Ellipse cx={32 - dx - 5} cy={cy + 5} rx="3.2" ry="2" fill="#fff" opacity="0.45" />
      <Ellipse cx={32 + dx + 5} cy={cy + 5} rx="3.2" ry="2" fill="#fff" opacity="0.45" />
    </G>
  );
}

function starPoints(cx, cy, outer, inner) {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI * i) / 5 - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

const LEAF = <Path d="M33 16 C35 8 45 7 48 11 C43 17 37 19 33 16 Z" fill={palette.leaf} stroke={INK} strokeWidth="2" strokeLinejoin="round" />;

const AVATAR_ART = {
  jeruk: (
    <G>
      <Circle cx="32" cy="36" r="21" fill={palette.jeru} stroke={INK} strokeWidth="2.6" />
      <Path d="M18 30 C20 24 25 20 30 19" stroke="#FFC28E" strokeWidth="3" strokeLinecap="round" fill="none" />
      {LEAF}
      <Face />
    </G>
  ),
  apel: (
    <G>
      <Path d="M32 21 C24 15 12 21 13 34 C14 47 24 56 32 53 C40 56 50 47 51 34 C52 21 40 15 32 21 Z" fill="#FF5A5F" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <Path d="M32 21 L31 13" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <Path d="M32 15 C36 8 44 9 45 12 C41 16 36 17 32 15 Z" fill={palette.leaf} stroke={INK} strokeWidth="1.8" />
      <Face cy={37} />
    </G>
  ),
  tetes: (
    <G>
      <Path d="M32 8 C40 21 50 30 50 40 C50 50 42 56 32 56 C22 56 14 50 14 40 C14 30 24 21 32 8 Z" fill="#5CBDFF" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <Path d="M21 38 C21 32 24 27 27 24" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.7" />
      <Face cy={40} />
    </G>
  ),
  brokoli: (
    <G>
      <Rect x="27" y="44" width="10" height="13" rx="4" fill="#9BE07A" stroke={INK} strokeWidth="2.4" />
      <G stroke={INK} strokeWidth="5.2">
        {[[22, 28, 10], [32, 22, 11], [42, 28, 10], [32, 34, 13], [20, 38, 8], [44, 38, 8]].map(([x, y, r]) => (
          <Circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="none" />
        ))}
      </G>
      <G fill={palette.leaf}>
        {[[22, 28, 10], [32, 22, 11], [42, 28, 10], [32, 34, 13], [20, 38, 8], [44, 38, 8]].map(([x, y, r]) => (
          <Circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
      </G>
      <Face cy={33} />
    </G>
  ),
  wortel: (
    <G>
      <G stroke={INK} strokeWidth="2.2" strokeLinecap="round">
        <Path d="M32 18 L27 8" />
        <Path d="M32 18 L32 6" />
        <Path d="M32 18 L37 8" />
      </G>
      <Path d="M17 22 C25 17 39 17 47 22 C45 36 39 50 32 58 C25 50 19 36 17 22 Z" fill="#FF9A3C" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <Path d="M22 42 L27 41 M38 47 L42 45" stroke="#D9701E" strokeWidth="2" strokeLinecap="round" />
      <Face cy={30} dx={6} />
    </G>
  ),
  stroberi: (
    <G>
      <Path d="M32 57 C20 51 11 39 13 29 C15 21 23 18 32 21 C41 18 49 21 51 29 C53 39 44 51 32 57 Z" fill="#FF4D6D" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <G fill="#FFE07A">
        {[[20, 32], [44, 32], [24, 45], [40, 45], [32, 51], [18, 40], [46, 40]].map(([x, y]) => (
          <Ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.3" ry="1.9" />
        ))}
      </G>
      <Polygon points="32,24 26,16 32,19 38,16" fill={palette.leaf} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <Face cy={34} />
    </G>
  ),
  semangka: (
    <G>
      <Circle cx="32" cy="35" r="22" fill={palette.leaf} stroke={INK} strokeWidth="2.6" />
      <Circle cx="32" cy="35" r="17.5" fill="#FF6B6B" />
      <G fill={INK}>
        {[[22, 46], [42, 46], [32, 50], [18, 36], [46, 36]].map(([x, y]) => (
          <Ellipse key={`${x}-${y}`} cx={x} cy={y} rx="1.2" ry="2" />
        ))}
      </G>
      <Face cy={33} />
    </G>
  ),
  telur: (
    <G>
      <Ellipse cx="32" cy="36" rx="18" ry="22" fill="#FFF8EA" stroke={INK} strokeWidth="2.6" />
      <Path d="M21 30 C21 24 25 19 29 17" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
      <Face cy={38} dx={6} />
    </G>
  ),
  bintang: (
    <G>
      <Polygon points={starPoints(32, 37, 25, 12)} fill={palette.sun} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <Polygon points="22,13 25,6 29,11 32,4 35,11 39,6 42,13" fill="#FFB020" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <Face cy={38} dx={6} />
    </G>
  ),
};

const AVATAR_BG = ['#FFF3C7', '#FFE3E4', '#E1F2FF', '#DCF5E6', '#FFE9D6', '#FFE3EC', '#DCF5E6', '#FFF3C7', '#E1F2FF'];

export function ProfileAvatar({ index = 0, size = 64, locked = false }) {
  const item = AVATARS[index] || AVATARS[0];
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx="32" cy="32" r="31" fill={locked ? palette.lockedSoft : AVATAR_BG[index] || '#fff'} />
      <G opacity={locked ? 0.25 : 1}>{AVATAR_ART[item.id]}</G>
    </Svg>
  );
}

// ---------- Latar ruang Jeru ----------
function Cloud({ x, y, s = 1 }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`} fill="#fff">
      <Ellipse cx="0" cy="0" rx="34" ry="16" />
      <Ellipse cx="-18" cy="-8" rx="18" ry="14" />
      <Ellipse cx="14" cy="-14" rx="22" ry="18" />
    </G>
  );
}

function Sky({ uid, top = '#5CBDFF', bottom = '#E1F2FF' }) {
  return (
    <G>
      <Defs>
        <LinearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={top} />
          <Stop offset="1" stopColor={bottom} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="400" height="800" fill={`url(#sky-${uid})`} />
    </G>
  );
}

function Tree({ x, y, s = 1 }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Rect x="-7" y="0" width="14" height="44" rx="4" fill="#B06F3C" />
      <Circle cx="0" cy="-12" r="34" fill={palette.leaf} />
      <Circle cx="-14" cy="-22" r="12" fill="#5FD696" opacity="0.7" />
    </G>
  );
}

function Scene({ id, uid }) {
  switch (id) {
    case 'titik':
      return (
        <G>
          <Rect width="400" height="800" fill="#E1F2FF" />
          <Defs>
            <Pattern id={`p-${uid}`} width="40" height="40" patternUnits="userSpaceOnUse">
              <Circle cx="10" cy="10" r="4.5" fill="#fff" />
              <Circle cx="30" cy="30" r="4.5" fill="#fff" />
            </Pattern>
          </Defs>
          <Rect width="400" height="800" fill={`url(#p-${uid})`} />
        </G>
      );
    case 'plus':
      return (
        <G>
          <Rect width="400" height="800" fill="#DCF5E6" />
          <Defs>
            <Pattern id={`p-${uid}`} width="46" height="46" patternUnits="userSpaceOnUse">
              <Path d="M23 15 L23 31 M15 23 L31 23" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
            </Pattern>
          </Defs>
          <Rect width="400" height="800" fill={`url(#p-${uid})`} />
        </G>
      );
    case 'makanan':
      return (
        <G>
          <Rect width="400" height="800" fill="#FFF3C7" />
          <Defs>
            <Pattern id={`p-${uid}`} width="100" height="100" patternUnits="userSpaceOnUse">
              <G opacity="0.75">
                <Circle cx="22" cy="26" r="10" fill="#FF7A7E" />
                <Path d="M22 16 C24 10 30 10 31 12 C28 16 24 17 22 16 Z" fill={palette.leaf} />
                <Path d="M66 12 C72 10 80 10 86 12 C84 22 80 32 76 38 C72 32 68 22 66 12 Z" fill="#FFAE5C" />
                <Path d="M76 12 L72 4 M76 12 L80 4" stroke={palette.leaf} strokeWidth="3" strokeLinecap="round" />
                <Path d="M28 62 C33 70 38 75 38 80 C38 86 33 89 28 89 C23 89 18 86 18 80 C18 75 23 70 28 62 Z" fill="#7CC8FF" />
                <Circle cx="76" cy="76" r="11" fill="#7BD99B" />
                <Circle cx="70" cy="70" r="6" fill="#7BD99B" />
                <Circle cx="82" cy="70" r="6" fill="#7BD99B" />
              </G>
            </Pattern>
          </Defs>
          <Rect width="400" height="800" fill={`url(#p-${uid})`} />
        </G>
      );
    case 'langit':
      return (
        <G>
          <Sky uid={uid} />
          <Circle cx="320" cy="120" r="70" fill="#FFE07A" opacity="0.35" />
          <Circle cx="320" cy="120" r="44" fill={palette.sun} />
          <Cloud x={90} y={150} s={1.2} />
          <Cloud x={300} y={300} s={0.9} />
          <Cloud x={120} y={420} s={0.8} />
        </G>
      );
    case 'pelangi':
      return (
        <G>
          <Sky uid={uid} top="#BEE2FF" bottom="#FFF9EF" />
          <G fill="none" strokeWidth="20">
            {['#FF6B6B', '#FFAE5C', '#FFE07A', '#7BD99B', '#5CBDFF', '#A48CFF'].map((c, i) => (
              <Circle key={c} cx="200" cy="520" r={240 - i * 20} stroke={c} />
            ))}
          </G>
          <Rect x="0" y="520" width="400" height="280" fill="#FFF9EF" />
          <Cloud x={50} y={510} s={1.3} />
          <Cloud x={350} y={510} s={1.3} />
        </G>
      );
    case 'taman':
      return (
        <G>
          <Sky uid={uid} />
          <Cloud x={300} y={130} />
          <Ellipse cx="80" cy="560" rx="260" ry="120" fill="#9BE07A" />
          <Ellipse cx="360" cy="580" rx="240" ry="110" fill="#7BD99B" />
          <Rect x="0" y="580" width="400" height="220" fill="#7BD99B" />
          <Tree x={60} y={470} s={1.1} />
          <Tree x={340} y={500} s={0.9} />
          <G>
            {[[40, 640], [120, 680], [300, 650], [360, 700], [200, 720], [80, 740]].map(([x, y], i) => (
              <G key={`${x}-${y}`}>
                <Circle cx={x} cy={y} r="7" fill={['#FF6B6B', '#FFE07A', '#FF8FB1'][i % 3]} />
                <Circle cx={x} cy={y} r="2.5" fill="#fff" />
              </G>
            ))}
          </G>
        </G>
      );
    case 'pantai':
      return (
        <G>
          <Sky uid={uid} top="#5CBDFF" bottom="#D6F0FF" />
          <Circle cx="90" cy="150" r="40" fill={palette.sun} />
          <Cloud x={300} y={170} s={0.9} />
          <Rect x="0" y="430" width="400" height="140" fill="#2C9CF6" />
          <G stroke="#BEE2FF" strokeWidth="5" strokeLinecap="round" fill="none">
            <Path d="M30 470 Q50 460 70 470 Q90 480 110 470" />
            <Path d="M230 500 Q250 490 270 500 Q290 510 310 500" />
          </G>
          <Path d="M0 560 Q100 530 200 555 Q300 580 400 550 L400 800 L0 800 Z" fill="#FFE3A3" />
          <G transform="translate(330 560)">
            <Rect x="-3" y="-90" width="6" height="96" fill="#B06F3C" />
            <Path d="M-60 -86 Q0 -136 60 -86 Z" fill="#FF6B6B" />
            <Path d="M-20 -86 Q0 -136 20 -86 Z" fill="#fff" />
          </G>
        </G>
      );
    case 'rumah':
      return (
        <G>
          <Rect width="400" height="800" fill="#FFE9D6" />
          <Defs>
            <Pattern id={`p-${uid}`} width="40" height="40" patternUnits="userSpaceOnUse">
              <Rect x="0" y="0" width="18" height="40" fill="#FFDDBF" />
            </Pattern>
          </Defs>
          <Rect width="400" height="560" fill={`url(#p-${uid})`} />
          {/* jendela */}
          <Rect x="40" y="120" width="150" height="170" rx="10" fill="#8FD3FF" stroke="#B06F3C" strokeWidth="10" />
          <Cloud x={95} y={190} s={0.6} />
          <Line x1="115" y1="120" x2="115" y2="290" stroke="#B06F3C" strokeWidth="8" />
          <Line x1="40" y1="205" x2="190" y2="205" stroke="#B06F3C" strokeWidth="8" />
          {/* bingkai foto */}
          <Rect x="250" y="140" width="100" height="84" rx="6" fill="#fff" stroke="#B06F3C" strokeWidth="8" />
          <Circle cx="300" cy="186" r="22" fill={palette.jeru} />
          <Path d="M300 164 C302 156 310 155 312 158 C308 163 303 164 300 164 Z" fill={palette.leaf} />
          {/* lampu */}
          <Line x1="300" y1="0" x2="300" y2="60" stroke={INK} strokeWidth="3" />
          <Path d="M270 90 L330 90 L316 60 L284 60 Z" fill={palette.sun} />
          {/* rak dan pot tanaman */}
          <Rect x="230" y="320" width="140" height="12" rx="4" fill="#B06F3C" />
          <Rect x="250" y="290" width="26" height="30" rx="4" fill="#FF8A2A" />
          <Circle cx="263" cy="282" r="14" fill={palette.leaf} />
          <Rect x="300" y="296" width="44" height="24" rx="3" fill="#5CBDFF" />
          {/* lantai kayu */}
          <Rect x="0" y="560" width="400" height="240" fill="#E8B27E" />
          <G stroke="#D49A63" strokeWidth="3">
            <Line x1="0" y1="620" x2="400" y2="620" />
            <Line x1="0" y1="690" x2="400" y2="690" />
            <Line x1="0" y1="760" x2="400" y2="760" />
            <Line x1="120" y1="560" x2="120" y2="620" />
            <Line x1="300" y1="620" x2="300" y2="690" />
            <Line x1="180" y1="690" x2="180" y2="760" />
          </G>
        </G>
      );
    case 'polos':
    default:
      return <Rect width="400" height="800" fill="#EAF6FF" />;
  }
}

// Latar penuh, menyesuaikan ukuran wadah (dipotong, bukan diregangkan).
export function PetBackground({ index = 0, style, uid = 'bg' }) {
  const item = BACKGROUNDS[index] || BACKGROUNDS[0];
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 400 800"
      preserveAspectRatio="xMidYMid slice"
      style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, style]}
      pointerEvents="none"
    >
      <Scene id={item.id} uid={`${uid}-${item.id}`} />
    </Svg>
  );
}

// Meja kayu tempat kartu makanan diletakkan.
export function FoodTable({ height = 150 }) {
  return (
    <Svg width="100%" height={height} viewBox="0 0 400 150" preserveAspectRatio="none" pointerEvents="none">
      <Ellipse cx="200" cy="146" rx="190" ry="6" fill={INK} opacity="0.12" />
      <Rect x="34" y="70" width="22" height="78" rx="4" fill="#A9652F" stroke={INK} strokeWidth="2.5" />
      <Rect x="344" y="70" width="22" height="78" rx="4" fill="#A9652F" stroke={INK} strokeWidth="2.5" />
      <Path d="M24 6 L376 6 L398 50 L2 50 Z" fill="#E8A96A" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <Path d="M40 14 L180 14" stroke="#F6C894" strokeWidth="4" strokeLinecap="round" />
      <Rect x="2" y="50" width="396" height="22" rx="4" fill="#C9814A" stroke={INK} strokeWidth="2.5" />
    </Svg>
  );
}

// Ikon tab Jeru: jeruk kecil berdaun. Berwarna saat tab aktif, garis saja saat tidak aktif.
export function JeruTabIcon({ size = 22, focused, color = INK }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 7.5 C12 5.5 13 4 15 3.4 C15.6 5.2 14.4 6.8 12 7.5 Z"
        fill={focused ? '#5FE08F' : 'none'}
        stroke={focused ? palette.leafDark : color}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="14" r="7.2" fill={focused ? palette.jeru : 'none'} stroke={focused ? INK : color} strokeWidth="2" />
      <Circle cx="9.6" cy="13.4" r="1" fill={focused ? INK : color} />
      <Circle cx="14.4" cy="13.4" r="1" fill={focused ? INK : color} />
      <Path d="M10 16.2 Q12 17.8 14 16.2" stroke={focused ? INK : color} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </Svg>
  );
}

// ---------- Ikon makanan di meja Jeru (16 makanan dari aiko-int) ----------
const S = { stroke: INK, strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round' };

const FOOD_ART = {
  air: (
    <G>
      <Rect x="25" y="9" width="14" height="6" rx="2" fill={palette.blue} {...S} />
      <Path d="M24 15 L40 15 L42 22 L42 52 C42 55 40 57 37 57 L27 57 C24 57 22 55 22 52 L22 22 Z" fill="#CFEFFF" {...S} />
      <Rect x="22" y="30" width="20" height="12" fill="#5CBDFF" />
      <Path d="M22 30 L42 30 M22 42 L42 42" {...S} />
      <Path d="M27 20 L27 26" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </G>
  ),
  brokoli: (
    <G>
      <Path d="M28 38 L26 56 L38 56 L36 38 Z" fill="#9BE07A" {...S} />
      <G fill={palette.leaf} {...S}>
        <Circle cx="22" cy="30" r="9" />
        <Circle cx="42" cy="30" r="9" />
        <Circle cx="32" cy="22" r="11" />
        <Circle cx="32" cy="34" r="9" />
      </G>
      <Circle cx="29" cy="19" r="2.5" fill="#5FE08F" />
    </G>
  ),
  yoghurt: (
    <G>
      <Path d="M18 20 L46 20 L42 54 C42 56 40 57 38 57 L26 57 C24 57 22 56 22 54 Z" fill="#fff" {...S} />
      <Rect x="16" y="14" width="32" height="7" rx="3" fill={palette.blueSky} {...S} />
      <Path d="M21 34 L43 34 L42 44 L22 44 Z" fill="#FFD1DC" />
      <Circle cx="32" cy="39" r="3.2" fill="#FF6699" />
    </G>
  ),
  kentang: (
    <G>
      <Path d="M14 36 C12 26 22 18 32 19 C44 20 52 27 50 37 C48 48 38 54 28 52 C19 50 15 44 14 36 Z" fill="#E1B07A" {...S} />
      <G fill="#B9844E">
        <Circle cx="25" cy="30" r="1.8" />
        <Circle cx="38" cy="28" r="1.6" />
        <Circle cx="33" cy="42" r="1.8" />
        <Circle cx="43" cy="38" r="1.4" />
      </G>
      <Path d="M20 26 C22 23 25 21 28 21" stroke="#F3D3A6" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </G>
  ),
  sayur: (
    <G>
      <Path d="M10 32 L54 32 C54 45 45 54 32 54 C19 54 10 45 10 32 Z" fill="#fff" {...S} />
      <Path d="M13 34 L51 34 C50 37 49 39 47 41 L17 41 C15 39 14 37 13 34 Z" fill="#CDEFC0" />
      <Path d="M22 31 C20 24 24 18 28 20 C30 24 27 29 22 31 Z" fill={palette.leaf} {...S} />
      <Path d="M36 31 C38 23 44 21 46 24 C45 28 41 31 36 31 Z" fill="#5FD696" {...S} />
      <Circle cx="31" cy="29" r="3.4" fill="#FF9A3C" {...S} />
    </G>
  ),
  nasi: (
    <G>
      <Path d="M16 34 C16 22 48 22 48 34 Z" fill="#fff" {...S} />
      <G fill="#E9E2D3">
        <Ellipse cx="26" cy="29" rx="2" ry="1.2" />
        <Ellipse cx="33" cy="26" rx="2" ry="1.2" />
        <Ellipse cx="39" cy="30" rx="2" ry="1.2" />
      </G>
      <Path d="M10 34 L54 34 C54 46 45 54 32 54 C19 54 10 46 10 34 Z" fill={palette.blueSky} {...S} />
      <Path d="M16 42 Q32 48 48 42" stroke="#fff" strokeWidth="2" fill="none" opacity="0.7" />
    </G>
  ),
  ikan: (
    <G>
      <Path d="M12 32 C18 20 38 18 46 32 C38 46 18 44 12 32 Z" fill="#7CC8FF" {...S} />
      <Path d="M46 32 L56 23 L55 41 Z" fill="#5CBDFF" {...S} />
      <Circle cx="21" cy="30" r="2.4" fill={INK} />
      <Path d="M28 26 Q31 32 28 38 M34 25 Q37 32 34 39" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
    </G>
  ),
  jagung: (
    <G>
      <Path d="M32 8 C42 12 44 30 40 46 L24 46 C20 30 22 12 32 8 Z" fill="#FFD84D" {...S} />
      <G stroke="#E5A300" strokeWidth="1.6">
        <Path d="M26 18 L38 18 M24 25 L40 25 M24 32 L40 32 M25 39 L39 39" />
        <Path d="M32 10 L32 45 M28 12 L27 45 M36 12 L37 45" />
      </G>
      <Path d="M24 46 C18 40 14 32 16 24 C22 30 26 38 28 48 Z" fill={palette.leaf} {...S} />
      <Path d="M40 46 C46 40 50 32 48 24 C42 30 38 38 36 48 Z" fill="#5FD696" {...S} />
      <Path d="M24 47 L40 47 L36 56 L28 56 Z" fill={palette.leaf} {...S} />
    </G>
  ),
  soda: (
    <G>
      <Path d="M20 14 L44 14 L44 54 C44 56 42 57 40 57 L24 57 C22 57 20 56 20 54 Z" fill="#FF5A5F" {...S} />
      <Rect x="21" y="10" width="22" height="5" rx="2" fill="#D9DDE6" {...S} />
      <Path d="M20 28 Q32 22 44 28 L44 38 Q32 32 20 38 Z" fill="#fff" />
      <Circle cx="38" cy="47" r="1.6" fill="#fff" opacity="0.8" />
      <Circle cx="34" cy="51" r="1.2" fill="#fff" opacity="0.8" />
    </G>
  ),
  keripik: (
    <G>
      <Path d="M16 12 L48 12 L46 20 L48 52 L16 52 L18 20 Z" fill={palette.sun} {...S} />
      <Path d="M17 20 L47 20 M17 46 L47 46" {...S} />
      <Path d="M24 38 C24 30 32 26 38 30 C40 35 34 40 24 38 Z" fill="#FFB020" {...S} />
      <Path d="M30 28 C32 25 37 25 38 27" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
    </G>
  ),
  biskuit: (
    <G>
      <Circle cx="32" cy="34" r="20" fill="#C8834A" {...S} />
      <Circle cx="32" cy="34" r="15" fill="none" stroke="#E0A46E" strokeWidth="2" strokeDasharray="3 4" />
      <G fill="#5A3417">
        <Circle cx="25" cy="28" r="2.6" />
        <Circle cx="38" cy="27" r="2.2" />
        <Circle cx="34" cy="38" r="2.6" />
        <Circle cx="24" cy="40" r="2" />
        <Circle cx="42" cy="38" r="1.8" />
      </G>
    </G>
  ),
  permen: (
    <G>
      <Path d="M8 22 L20 28 L20 38 L8 44 Z" fill="#FFB3C7" {...S} />
      <Path d="M56 22 L44 28 L44 38 L56 44 Z" fill="#FFB3C7" {...S} />
      <Ellipse cx="32" cy="33" rx="14" ry="11" fill="#FF6699" {...S} />
      <Path d="M24 26 Q32 34 26 41 M32 23 Q40 32 34 43" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </G>
  ),
  mi: (
    <G>
      <Path d="M18 30 Q22 22 26 30 Q30 38 34 30 Q38 22 42 30 Q44 34 46 30" stroke="#FFD84D" strokeWidth="4" fill="none" strokeLinecap="round" />
      <Path d="M44 30 L52 10 M40 30 L46 10" stroke="#B06F3C" strokeWidth="2.6" strokeLinecap="round" />
      <Path d="M10 32 L54 32 C54 45 45 54 32 54 C19 54 10 45 10 32 Z" fill="#FF6B6B" {...S} />
      <Path d="M18 40 L46 40" stroke="#fff" strokeWidth="2.4" strokeDasharray="4 4" />
    </G>
  ),
  donat: (
    <G>
      <Circle cx="32" cy="33" r="20" fill="#E8A96A" {...S} />
      <Path d="M14 30 C16 18 28 13 38 15 C48 18 52 26 50 34 C46 38 42 34 38 37 C34 40 30 35 26 38 C22 40 16 36 14 30 Z" fill="#FF8FB1" {...S} />
      <Circle cx="32" cy="33" r="6.5" fill="#FFF3C7" {...S} />
      <G stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
        <Path d="M22 24 L25 23" />
        <Path d="M40 22 L42 25" />
        <Path d="M44 30 L46 31" />
      </G>
      <G stroke="#5CBDFF" strokeWidth="2.2" strokeLinecap="round">
        <Path d="M30 20 L33 19" />
        <Path d="M20 31 L22 33" />
      </G>
    </G>
  ),
  eskrim: (
    <G>
      <Path d="M22 32 L42 32 L32 58 Z" fill="#E8B27E" {...S} />
      <Path d="M25 38 L39 38 M28 45 L36 45" stroke="#C9814A" strokeWidth="1.8" />
      <Circle cx="32" cy="24" r="12" fill="#8B5A3C" {...S} />
      <Path d="M20 28 C22 34 42 34 44 28" fill="#8B5A3C" {...S} />
      <Circle cx="28" cy="20" r="2.4" fill="#B57B57" />
      <Circle cx="35" cy="8" r="3.4" fill="#FF5A5F" {...S} />
    </G>
  ),
  sosis: (
    <G>
      <Path d="M32 46 L32 58" stroke="#B06F3C" strokeWidth="3" strokeLinecap="round" />
      <Rect x="22" y="10" width="20" height="38" rx="10" fill="#D9603B" {...S} />
      <Path d="M27 18 L37 22 M27 26 L37 30 M27 34 L37 38" stroke="#A9432A" strokeWidth="2" strokeLinecap="round" />
      <Path d="M27 14 C29 12 32 12 34 13" stroke="#F09A7A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </G>
  ),
};

const FOOD_TINT = {
  air: '#E1F2FF', brokoli: '#DCF5E6', yoghurt: '#FFE3EC', kentang: '#FFF3C7', sayur: '#DCF5E6', nasi: '#E1F2FF',
  ikan: '#E1F2FF', jagung: '#FFF3C7', soda: '#FFE3E4', keripik: '#FFF3C7', biskuit: '#FFE9D6', permen: '#FFE3EC',
  mi: '#FFE3E4', donat: '#FFE3EC', eskrim: '#FFE9D6', sosis: '#FFE9D6',
};

// Ikon satu makanan dalam bingkai stiker. id yang tidak dikenal memakai piring kosong.
export function FoodIcon({ id, size = 48 }) {
  const art = FOOD_ART[id] || (
    <G>
      <Circle cx="32" cy="34" r="20" fill="#fff" {...S} />
      <Circle cx="32" cy="34" r="12" fill="none" stroke="#E0D1BA" strokeWidth="2" />
    </G>
  );
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x="3" y="5" width="58" height="58" rx="16" fill={INK} opacity="0.1" />
      <Rect x="2" y="2" width="58" height="58" rx="16" fill={FOOD_TINT[id] || '#FFF9EF'} />
      {art}
    </Svg>
  );
}
