import type { ReactElement } from 'react'
import { avatarName, type AvatarId } from '../catalog'

const INK = '#1b2233'

/** Lustrzana para elementów względem osi pionowej. */
function Pair({ children }: { children: ReactElement }) {
  return (
    <>
      {children}
      <g transform="matrix(-1 0 0 1 100 0)">{children}</g>
    </>
  )
}

const Head = ({ fill, rx = 30, ry = 28, cy = 56 }: { fill: string; rx?: number; ry?: number; cy?: number }) => (
  <ellipse cx="50" cy={cy} rx={rx} ry={ry} fill={fill} />
)
const Eyes = ({ x = 38, y = 52, r = 4.5, white = false }: { x?: number; y?: number; r?: number; white?: boolean }) => (
  <Pair>
    <g>
      {white && <circle cx={x} cy={y} r={r + 4} fill="#fff" />}
      <circle cx={x} cy={y} r={r} fill={INK} />
      <circle cx={x + 1.5} cy={y - 1.5} r={r * 0.32} fill="#fff" />
    </g>
  </Pair>
)
const RoundEars = ({ fill, inner, x = 26, y = 32, r = 12 }: { fill: string; inner: string; x?: number; y?: number; r?: number }) => (
  <Pair>
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} />
      <circle cx={x} cy={y} r={r * 0.55} fill={inner} />
    </g>
  </Pair>
)
const PointyEars = ({ fill, inner }: { fill: string; inner: string }) => (
  <Pair>
    <g>
      <path d="M22 48 L24 14 L48 32 Z" fill={fill} stroke={fill} strokeWidth="4" strokeLinejoin="round" />
      <path d="M28 38 L29 24 L39 32 Z" fill={inner} />
    </g>
  </Pair>
)
const SideEars = ({ fill, inner }: { fill: string; inner: string }) => (
  <Pair>
    <g>
      <ellipse cx="17" cy="44" rx="12" ry="7" transform="rotate(20 17 44)" fill={fill} />
      <ellipse cx="17" cy="44" rx="7" ry="3.5" transform="rotate(20 17 44)" fill={inner} />
    </g>
  </Pair>
)
const Nose = ({ y = 62, fill = INK }: { y?: number; fill?: string }) => (
  <path d={`M45 ${y} h10 l-5 6 z`} fill={fill} stroke={fill} strokeWidth="2" strokeLinejoin="round" />
)
const Smile = ({ y = 70, w = 8, color = INK }: { y?: number; w?: number; color?: string }) => (
  <path
    d={`M${50 - w} ${y} q${w / 2} 5 ${w} 0 q${w / 2} 5 ${w} 0`}
    fill="none"
    stroke={color}
    strokeWidth="2.5"
    strokeLinecap="round"
  />
)
const Grin = ({ y = 70, w = 10 }: { y?: number; w?: number }) => (
  <path d={`M${50 - w} ${y} q${w} 9 ${w * 2} 0`} fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
)
const Muzzle = ({ fill, y = 68, rx = 15, ry = 11 }: { fill: string; y?: number; rx?: number; ry?: number }) => (
  <ellipse cx="50" cy={y} rx={rx} ry={ry} fill={fill} />
)
const Nostrils = ({ y, x = 45, fill = INK }: { y: number; x?: number; fill?: string }) => (
  <Pair>
    <ellipse cx={x} cy={y} rx="2" ry="2.8" fill={fill} />
  </Pair>
)
const Whiskers = ({ color = INK }: { color?: string }) => (
  <Pair>
    <path d="M30 64 L12 60 M30 68 L12 71" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Pair>
)
const Cheeks = ({ fill = '#f58ba0', x = 30, y = 64 }: { fill?: string; x?: number; y?: number }) => (
  <Pair>
    <circle cx={x} cy={y} r="4.5" fill={fill} />
  </Pair>
)

/** Tło i rysunek każdego zwierzątka. Wszystkie w polu 100×100. */
const ART: Record<AvatarId, [background: string, art: ReactElement]> = {
  cat: ['#ffc928', <><PointyEars fill="#6b7690" inner="#f5a3b5" /><Head fill="#6b7690" /><path d="M50 28 v12 M41 30 l2 9 M59 30 l-2 9" stroke="#3d465c" strokeWidth="4" strokeLinecap="round" /><Muzzle fill="#e6eaf2" /><Eyes white /><Nose fill="#e8637f" /><Smile /><Whiskers /></>],
  dog: ['#5fb4f0', <><Head fill="#d99a52" /><Pair><path d="M30 32 Q10 28 12 56 Q15 70 26 62 Z" fill="#7a4a22" /></Pair><circle cx="62" cy="52" r="10" fill="#7a4a22" /><Muzzle fill="#fff1dc" rx={16} ry={13} /><Eyes /><Nose y={60} /><Smile y={70} /><path d="M46 74 h8 v5 a4 4 0 0 1 -8 0 z" fill="#ef5f7a" /></>],
  fox: ['#1d7a5a', <><PointyEars fill="#f07a24" inner="#3b2415" /><path d="M18 46 Q50 18 82 46 Q76 72 50 86 Q24 72 18 46 Z" fill="#f07a24" /><Pair><path d="M19 52 Q36 54 50 86 Q27 76 19 52 Z" fill="#fff" /></Pair><Eyes y={54} /><circle cx="50" cy="81" r="5" fill={INK} /></>],
  wolf: ['#8fa9ff', <><PointyEars fill="#4a5468" inner="#aab4c6" /><path d="M16 46 L22 58 L18 64 L30 74 L50 88 L70 74 L82 64 L78 58 L84 46 Q50 18 16 46 Z" fill="#4a5468" /><path d="M50 42 Q34 60 34 70 L50 86 L66 70 Q66 60 50 42 Z" fill="#d5dbe6" /><Eyes x={36} y={54} white r={3.5} /><Nose y={68} /><Smile y={77} w={6} /></>],
  bear: ['#a5d86e', <><RoundEars fill="#7b4b2a" inner="#d29a6c" /><Head fill="#7b4b2a" /><Muzzle fill="#e2b78c" /><Eyes /><Nose y={61} /><Smile /></>],
  panda: ['#ef6b5b', <><RoundEars fill={INK} inner={INK} /><Head fill="#fff" /><Pair><ellipse cx="37" cy="53" rx="9" ry="11" transform="rotate(25 37 53)" fill={INK} /></Pair><Pair><circle cx="38" cy="52" r="3.5" fill="#fff" /></Pair><Nose y={63} /><Smile y={71} /></>],
  koala: ['#f7a8c4', <><RoundEars fill="#8b98ad" inner="#f2f4f8" x={20} y={40} r={16} /><Head fill="#8b98ad" rx={27} /><Eyes x={36} /><ellipse cx="50" cy="61" rx="7" ry="10" fill={INK} /><Grin y={75} w={7} /></>],
  lion: ['#39a7a0', <><circle cx="50" cy="54" r="40" fill="#b4541a" /><path d="M50 12 l6 9 9-7 2 11 11-3 -2 11 11 1 -5 10 10 5 -9 7 7 8 -11 3 3 11 -11-1 -1 11 -10-5 -5 10 -5-10 -10 5 -1-11 -11 1 3-11 -11-3 7-8 -9-7 10-5 -5-10 11-1 -2-11 11 3 2-11 9 7 Z" fill="#b4541a" /><Head fill="#f7b63e" rx={26} ry={25} cy={55} /><Muzzle fill="#fff1d2" y={67} rx={13} ry={10} /><Eyes x={40} /><Nose y={60} /><Smile y={69} w={7} /></>],
  tiger: ['#2f8f4e', <><RoundEars fill="#f58a1f" inner="#fff" /><Head fill="#f58a1f" /><path d="M50 28 v13 M41 30 l2 9 M59 30 l-2 9" stroke={INK} strokeWidth="4" strokeLinecap="round" /><Pair><path d="M21 52 l9 2 M20 60 l9 1 M23 69 l8-2" stroke={INK} strokeWidth="4" strokeLinecap="round" /></Pair><Muzzle fill="#fff" /><Eyes x={39} /><Nose fill="#e8637f" /><Smile /></>],
  rabbit: ['#7b6cf0', <><Pair><g><ellipse cx="37" cy="24" rx="8" ry="21" fill="#f3f4f8" /><ellipse cx="37" cy="25" rx="4" ry="14" fill="#f5a3b5" /></g></Pair><Head fill="#f3f4f8" rx={27} ry={25} cy={62} /><Eyes y={58} /><Cheeks y={69} /><Nose y={66} fill="#e8637f" /><rect x="46" y="75" width="8" height="8" rx="1.5" fill="#fff" stroke={INK} strokeWidth="2" /></>],
  mouse: ['#f5b942', <><RoundEars fill="#9aa5b8" inner="#f7b9c8" x={23} y={32} r={18} /><Head fill="#9aa5b8" rx={25} ry={25} cy={60} /><Eyes y={56} /><circle cx="50" cy="70" r="5" fill="#e8637f" /><Whiskers /><Grin y={77} w={5} /></>],
  hamster: ['#4fb8d8', <><RoundEars fill="#d98a3d" inner="#f7c9b0" x={28} y={32} r={9} /><Head fill="#d98a3d" rx={34} ry={28} /><path d="M50 30 Q40 50 18 60 Q22 84 50 84 Q78 84 82 60 Q60 50 50 30 Z" fill="#fff3e0" /><Eyes x={37} /><Cheeks x={27} y={66} /><Nose y={60} fill="#e8637f" /><Smile y={69} w={6} /></>],
  monkey: ['#ffd95a', <><RoundEars fill="#7a4526" inner="#f0bd90" x={18} y={54} r={12} /><Head fill="#7a4526" cy={54} rx={31} ry={31} /><Pair><circle cx="39" cy="50" r="13" fill="#f0bd90" /></Pair><Muzzle fill="#f0bd90" y={69} rx={20} ry={13} /><Eyes x={40} y={51} /><Nostrils y={63} x={47} /><Grin y={71} w={11} /></>],
  elephant: ['#f59aa8', <><Pair><g><ellipse cx="17" cy="48" rx="16" ry="22" fill="#7f8ea6" /><ellipse cx="17" cy="48" rx="9" ry="14" fill="#b7c1d1" /></g></Pair><Head fill="#94a2b8" rx={26} ry={28} cy={48} /><Eyes x={37} y={46} /><path d="M50 54 v24 q0 9 9 7" fill="none" stroke="#94a2b8" strokeWidth="14" strokeLinecap="round" /><path d="M44 62 h12 M44 70 h12" stroke="#6d7b92" strokeWidth="2.5" strokeLinecap="round" /><Pair><path d="M38 66 q-4 8 2 13" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" /></Pair></>],
  giraffe: ['#6cc06a', <><Pair><g><path d="M42 30 V14" stroke="#c98a2b" strokeWidth="5" strokeLinecap="round" /><circle cx="42" cy="13" r="5" fill="#6b3f18" /></g></Pair><SideEars fill="#f5c04e" inner="#f7dba0" /><path d="M26 42 Q28 26 50 26 Q72 26 74 42 L66 78 Q62 88 50 88 Q38 88 34 78 Z" fill="#f5c04e" /><path d="M46 28 h10 l3 9 -8 5 -8-5 z M28 56 l7-2 2 8 -5 4 z M72 56 l-7-2 -2 8 5 4 z" fill="#a8621f" /><Muzzle fill="#fbe5b6" y={77} rx={16} ry={11} /><Eyes x={36} y={48} /><Nostrils y={73} /><Grin y={80} w={7} /></>],
  zebra: ['#f07fb0', <><PointyEars fill="#fff" inner={INK} /><path d="M24 44 Q28 26 50 26 Q72 26 76 44 L68 78 Q62 88 50 88 Q38 88 32 78 Z" fill="#fff" /><path d="M50 24 v20 M39 28 l4 13 M61 28 l-4 13" stroke={INK} strokeWidth="5" strokeLinecap="round" /><Pair><path d="M27 57 l10 2 M30 66 l8 1" stroke={INK} strokeWidth="5" strokeLinecap="round" /></Pair><Muzzle fill="#4a5468" y={79} rx={17} ry={10} /><Eyes x={35} y={49} /><Nostrils y={77} fill="#fff" /></>],
  cow: ['#7ccf8a', <><Pair><path d="M34 32 Q22 28 24 14 Q32 24 42 28 Z" fill="#e8d6a8" /></Pair><SideEars fill={INK} inner="#f5a3b5" /><path d="M24 44 Q28 26 50 26 Q72 26 76 44 L70 74 Q62 88 50 88 Q38 88 30 74 Z" fill="#fff" /><path d="M54 26 Q74 28 76 46 L73 60 Q56 60 56 46 Z" fill={INK} /><Muzzle fill="#f7b0b8" y={76} rx={21} ry={12} /><Eyes x={37} y={49} white r={3.5} /><Nostrils y={73} x={43} /><Grin y={79} w={7} /></>],
  pig: ['#5bc0be', <><Pair><path d="M24 44 L20 20 L44 30 Z" fill="#e8718c" stroke="#e8718c" strokeWidth="4" strokeLinejoin="round" /></Pair><Head fill="#f7a1b3" rx={33} ry={30} /><Eyes x={36} y={50} /><ellipse cx="50" cy="63" rx="13" ry="9.5" fill="#e8718c" /><Nostrils y={63} fill="#8d2f48" /><Grin y={76} w={7} /></>],
  sheep: ['#4c8fe8', <><g fill="#fff"><circle cx="50" cy="26" r="15" /><circle cx="31" cy="32" r="13" /><circle cx="69" cy="32" r="13" /><circle cx="22" cy="50" r="13" /><circle cx="78" cy="50" r="13" /><circle cx="26" cy="68" r="13" /><circle cx="74" cy="68" r="13" /></g><Head fill="#4b4152" rx={21} ry={26} cy={59} /><g fill="#fff"><circle cx="50" cy="34" r="9" /><circle cx="39" cy="37" r="7" /><circle cx="61" cy="37" r="7" /></g><Eyes x={42} y={57} white r={3} /><path d="M46 70 l4 4 4-4" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" /></>],
  horse: ['#e9c46a', <><PointyEars fill="#8a4f2a" inner="#d29a6c" /><path d="M26 44 Q28 26 50 26 Q72 26 74 44 L68 78 Q62 90 50 90 Q38 90 32 78 Z" fill="#8a4f2a" /><path d="M50 40 L45 66 h10 Z" fill="#fff" /><path d="M36 30 Q42 12 58 16 Q66 22 62 34 Q56 42 48 44 Q50 34 36 30 Z" fill="#3b2415" /><Muzzle fill="#c98d63" y={78} rx={17} ry={11} /><Eyes x={35} y={52} /><Nostrils y={75} x={43} /><Grin y={82} w={6} /></>],
  deer: ['#3f7fbf', <><Pair><path d="M38 30 Q26 24 26 6 M30 20 Q20 20 15 11" fill="none" stroke="#e8d6a8" strokeWidth="5" strokeLinecap="round" /></Pair><SideEars fill="#b06d38" inner="#f3d2b0" /><path d="M26 46 Q28 28 50 28 Q72 28 74 46 Q70 72 50 88 Q30 72 26 46 Z" fill="#b06d38" /><path d="M50 58 Q36 66 38 76 Q44 86 50 87 Q56 86 62 76 Q64 66 50 58 Z" fill="#f3d2b0" /><g fill="#f3d2b0"><circle cx="50" cy="36" r="2.5" /><circle cx="42" cy="38" r="2.5" /><circle cx="58" cy="38" r="2.5" /></g><Eyes x={37} y={54} /><circle cx="50" cy="71" r="5.5" fill={INK} /><Grin y={79} w={5} /></>],
  hedgehog: ['#b7e07a', <><path d="M50 12 l7 11 10-9 2 13 13-3 -4 13 13 3 -9 10 10 8 -12 6 5 12 H15 l5-12 -12-6 10-8 -9-10 13-3 -4-13 13 3 2-13 10 9 Z" fill="#5c3d28" /><path d="M24 62 Q24 40 38 42 Q46 42 50 50 Q54 42 62 42 Q76 40 76 62 Q74 86 50 86 Q26 86 24 62 Z" fill="#f2cfa2" /><Eyes x={39} y={59} /><Cheeks x={33} y={70} /><circle cx="50" cy="69" r="5" fill={INK} /><Grin y={77} w={6} /></>],
  raccoon: ['#ff9f5a', <><PointyEars fill="#6d7688" inner="#e6eaf2" /><Head fill="#a4adbd" rx={32} ry={28} /><Pair><path d="M50 48 Q34 38 19 54 Q22 68 38 64 Q46 62 50 54 Z" fill="#2c3448" /></Pair><path d="M50 30 L44 52 h12 Z" fill="#e6eaf2" /><Muzzle fill="#fff" y={70} rx={13} ry={11} /><Pair><g><circle cx="37" cy="54" r="5" fill="#fff" /><circle cx="37.5" cy="54" r="2.8" fill={INK} /></g></Pair><Nose y={63} /><Smile y={72} w={6} /></>],
  frog: ['#f78fb3', <><Pair><circle cx="31" cy="32" r="14" fill="#3fa34d" /></Pair><Head fill="#3fa34d" rx={36} ry={27} cy={60} /><Eyes x={31} y={31} white r={5} /><Nostrils y={54} x={46} fill="#1f5c2a" /><Cheeks x={24} y={65} fill="#8fdc8a" /><path d="M26 66 Q50 86 74 66" fill="none" stroke="#1f5c2a" strokeWidth="3.5" strokeLinecap="round" /></>],
  crocodile: ['#ffcf56', <><Pair><circle cx="34" cy="28" r="12" fill="#4f9a3a" /></Pair><path d="M22 40 Q24 28 50 28 Q76 28 78 40 L74 78 Q72 88 50 88 Q28 88 26 78 Z" fill="#4f9a3a" /><Eyes x={34} y={27} white r={4} /><Nostrils y={58} x={43} fill="#26541a" /><path d="M28 70 l5 7 5-7 6 7 6-7 6 7 6-7 5 7 5-7 z" fill="#fff" /><path d="M28 70 H72" stroke="#26541a" strokeWidth="3" strokeLinecap="round" /><g fill="#82c46a"><circle cx="50" cy="38" r="3" /><circle cx="42" cy="44" r="3" /><circle cx="58" cy="44" r="3" /></g></>],
  turtle: ['#8ed1fc', <><path d="M10 74 Q10 30 50 30 Q90 30 90 74 Z" fill="#8a5a2b" /><path d="M50 32 v12 M24 42 l10 10 M76 42 l-10 10 M12 64 h12 M88 64 h-12" stroke="#5e3a17" strokeWidth="4" strokeLinecap="round" /><Head fill="#6fbf4b" rx={25} ry={23} cy={66} /><Eyes x={41} y={62} white r={4} /><Grin y={74} w={9} /></>],
  penguin: ['#6fd3e8', <><Head fill="#222b40" rx={32} ry={34} cy={52} /><path d="M50 40 Q44 28 32 34 Q22 44 26 62 Q32 84 50 84 Q68 84 74 62 Q78 44 68 34 Q56 28 50 40 Z" fill="#fff" /><Eyes x={39} y={52} /><path d="M40 61 h20 l-10 11 z" fill="#f59a1f" stroke="#f59a1f" strokeWidth="3" strokeLinejoin="round" /><Cheeks x={31} y={65} /></>],
  owl: ['#5d5bd4', <><Pair><path d="M20 46 L18 16 L46 30 Z" fill="#7a5230" /></Pair><Head fill="#a8754a" rx={34} ry={34} cy={54} /><Pair><g><circle cx="36" cy="50" r="15" fill="#fff" /><circle cx="37" cy="50" r="7.5" fill="#f5b21f" /><circle cx="37" cy="50" r="4.5" fill={INK} /></g></Pair><path d="M44 60 h12 l-6 11 z" fill="#f59a1f" stroke="#f59a1f" strokeWidth="2" strokeLinejoin="round" /><path d="M36 76 q4 5 8 0 M46 80 q4 5 8 0 M56 76 q4 5 8 0" stroke="#5e3a17" strokeWidth="3" fill="none" strokeLinecap="round" /></>],
  chick: ['#58b368', <><path d="M50 26 Q40 14 46 8 Q52 12 50 20 Q56 8 62 12 Q62 20 50 26 Z" fill="#f59a1f" /><Head fill="#ffdc4a" rx={33} ry={32} cy={56} /><Eyes x={37} y={52} /><path d="M41 60 h18 l-9 5 z" fill="#f59a1f" /><path d="M43 66 h14 l-7 7 z" fill="#d9760a" /><Cheeks x={28} y={65} fill="#f7a35c" /></>],
  duck: ['#ff8c7a', <><Head fill="#1f7a4d" rx={30} ry={33} cy={50} /><path d="M24 74 Q50 86 76 74 L78 84 Q50 96 22 84 Z" fill="#fff" /><Eyes x={38} y={42} white r={4} /><path d="M26 62 Q30 52 50 54 Q70 52 74 62 Q70 74 50 72 Q30 74 26 62 Z" fill="#ffb52e" /><path d="M29 63 Q50 68 71 63" stroke="#b86d00" strokeWidth="2.5" fill="none" strokeLinecap="round" /><Nostrils y={58} x={46} fill="#b86d00" /></>],
  octopus: ['#ffe08a', <><g fill="none" stroke="#8e44c9" strokeWidth="10" strokeLinecap="round"><path d="M28 62 Q26 82 14 80 M40 68 Q40 88 32 90 M60 68 Q60 88 68 90 M72 62 Q74 82 86 80" /></g><path d="M20 48 Q20 14 50 14 Q80 14 80 48 Q80 74 50 74 Q20 74 20 48 Z" fill="#8e44c9" /><g fill="#b980e6"><circle cx="38" cy="25" r="4" /><circle cx="50" cy="21" r="3" /><circle cx="63" cy="27" r="4" /></g><Eyes x={38} y={46} white r={5} /><Grin y={59} w={8} /></>],
  shark: ['#2c6fbb', <><path d="M44 28 Q48 10 62 6 Q58 18 62 30 Z" fill="#6f86a6" /><Pair><path d="M22 60 L4 74 L26 76 Z" fill="#6f86a6" /></Pair><Head fill="#8ea4c2" rx={34} ry={32} cy={56} /><path d="M20 66 Q50 54 80 66 Q72 88 50 88 Q28 88 20 66 Z" fill="#fff" /><Eyes x={34} y={49} /><path d="M32 70 Q50 64 68 70 Q62 82 50 82 Q38 82 32 70 Z" fill="#8d2f48" /><path d="M34 69 l5 6 5-8 6 7 6-7 5 8 5-6 Q50 63 34 69 Z" fill="#fff" /></>],
}

export interface AvatarProps {
  id: AvatarId
  size?: number
  /** Ustaw, gdy obok jest już tekst i nazwa byłaby powtórzeniem. */
  decorative?: boolean
}

export function Avatar({ id, size = 56, decorative = false }: AvatarProps) {
  const [background, art] = ART[id]
  const a11y = decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': avatarName(id) }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ flex: 'none', borderRadius: '22%' }} {...a11y}>
      <rect width="100" height="100" fill={background} />
      {art}
    </svg>
  )
}
