import { answerOf, type Fact } from '../math-engine'

export type VisualType = 'cubes' | 'array' | 'groups' | 'line'

/** Powyżej tej liczby pojedyncze kostki i grupy są nieczytelne, więc rysujemy siatkę. */
const DETAIL_LIMIT = 100

interface Layout {
  rows: number
  cols: number
  total: number
  label: string
}

/** Mnożenie: a rzędów po b. Dzielenie: tyle rzędów, ile wynosi dzielnik, a w rzędzie wynik. */
function layoutOf(f: Fact): Layout {
  const result = answerOf(f)
  return f.op === 'mul'
    ? { rows: f.a, cols: f.b, total: result, label: `${f.a} razy po ${f.b}, razem ${result}` }
    : { rows: f.b, cols: result, total: f.a, label: `${f.a} podzielone na równe części: ${f.b}, w każdej ${result}` }
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
/** Co piąty rząd i kolumna mają odstęp, żeby łatwiej było liczyć. */
const offset = (i: number, step: number) => i * step + Math.floor(i / 5) * step * 0.3
const extent = (n: number, step: number) => offset(n - 1, step) + step

const svgProps = (w: number, h: number, label: string) => ({
  viewBox: `0 0 ${w} ${h}`,
  role: 'img',
  'aria-label': label,
  className: 'visual',
})

const MAIN = 'var(--visual)'
const SIDE = 'var(--visual-side)'
const ALT = 'var(--visual-alt)'
const ALT_SIDE = 'var(--visual-alt-side)'

export function Cubes({ fact }: { fact: Fact }) {
  const { rows, cols, label } = layoutOf(fact)
  const step = 20
  return (
    <svg {...svgProps(extent(cols, step), extent(rows, step), label)}>
      {range(rows).flatMap((r) =>
        range(cols).map((c) => (
          <g key={`${r}-${c}`} data-unit transform={`translate(${offset(c, step) + 1} ${offset(r, step) + 1})`}>
            <rect width="18" height="18" rx="3" fill={r % 2 ? ALT_SIDE : SIDE} />
            <rect width="18" height="14" rx="3" fill={r % 2 ? ALT : MAIN} />
            <circle cx="9" cy="7" r="3.6" fill={r % 2 ? ALT_SIDE : SIDE} opacity="0.45" />
          </g>
        )),
      )}
    </svg>
  )
}

export function ArrayGrid({ fact }: { fact: Fact }) {
  const { rows, cols, label } = layoutOf(fact)
  const step = 20
  const pad = 26
  const text = { fontSize: 15, fontWeight: 600, fill: 'currentColor', textAnchor: 'middle' as const }
  return (
    <svg {...svgProps(pad + cols * step + 2, pad + rows * step + 2, label)}>
      <text {...text} x={pad + (cols * step) / 2} y={16}>{cols}</text>
      <text {...text} x={12} y={pad + (rows * step) / 2 + 5}>{rows}</text>
      {range(rows).flatMap((r) =>
        range(cols).map((c) => (
          <rect
            key={`${r}-${c}`}
            data-unit
            x={pad + c * step}
            y={pad + r * step}
            width={step}
            height={step}
            fill={(r + c) % 2 ? ALT : MAIN}
            stroke="var(--card)"
          />
        )),
      )}
    </svg>
  )
}

export function Groups({ fact }: { fact: Fact }) {
  const { rows, cols, label } = layoutOf(fact)
  const across = Math.ceil(Math.sqrt(cols))
  const size = across * 16 + 12
  const perRow = Math.min(rows, rows > 4 ? Math.ceil(rows / 2) : rows)
  const lines = Math.ceil(rows / perRow)
  const gap = 8
  return (
    <svg {...svgProps(perRow * (size + gap), lines * (size + gap), label)}>
      {range(rows).map((g) => (
        <g key={g} transform={`translate(${(g % perRow) * (size + gap) + 4} ${Math.floor(g / perRow) * (size + gap) + 4})`}>
          <rect width={size} height={size} rx="10" fill="var(--card)" stroke="var(--line)" strokeWidth="2" />
          {range(cols).map((i) => {
            const x = 14 + (i % across) * 16
            const y = 14 + Math.floor(i / across) * 16
            return <circle key={i} data-unit cx={x} cy={y} r="6.5" fill={g % 2 ? ALT : MAIN} stroke={g % 2 ? ALT_SIDE : SIDE} strokeWidth="1.5" />
          })}
        </g>
      ))}
    </svg>
  )
}

export function NumberLine({ fact }: { fact: Fact }) {
  // Mnożenie: a skoków po b. Dzielenie: skoki po dzielniku, a ich liczba to wynik.
  const jumps = fact.op === 'mul' ? fact.a : answerOf(fact)
  const size = fact.b
  const total = jumps * size
  const label = `Skoki po ${size}: ${jumps}. Koniec na ${total}`
  const width = 340
  const x = (jump: number) => 20 + (jump / jumps) * (width - 40)
  return (
    <svg {...svgProps(width, 92, label)}>
      <path d={`M12 60 H${width - 12}`} stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      {range(jumps + 1).map((i) => (
        <g key={i}>
          <path d={`M${x(i)} 53 v14`} stroke="currentColor" strokeWidth="2.5" />
          {(jumps <= 10 || i % 2 === 0 || i === jumps) && !(jumps > 10 && i === jumps - 1) && (
            <text x={x(i)} y={84} fontSize="13" fontWeight="600" fill="currentColor" textAnchor="middle">
              {i * size}
            </text>
          )}
        </g>
      ))}
      {range(jumps).map((i) => (
        <path
          key={i}
          data-unit
          d={`M${x(i)} 50 Q${(x(i) + x(i + 1)) / 2} 4 ${x(i + 1)} 50`}
          fill="none"
          stroke={i % 2 ? ALT : MAIN}
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}

function Zero({ fact }: { fact: Fact }) {
  const text =
    fact.op === 'div'
      ? `Nie ma czego dzielić, więc w każdej części jest 0.`
      : fact.a === 0
        ? `Zero razy po ${fact.b}. Nic nie układamy.`
        : `${fact.a} razy po zero. Wszystkie rzędy są puste.`
  return <p className="visual-zero">{text}</p>
}

/** Wizualizacja wybranego rodzaju, z zastępstwem dla zera i dużych wyników. */
export function Visual({ fact, type }: { fact: Fact; type: VisualType }) {
  const { total } = layoutOf(fact)
  if (total === 0) return <Zero fact={fact} />
  if (type === 'line') return <NumberLine fact={fact} />
  if (type === 'array' || total > DETAIL_LIMIT) return <ArrayGrid fact={fact} />
  return type === 'groups' ? <Groups fact={fact} /> : <Cubes fact={fact} />
}
