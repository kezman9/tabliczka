import {
  MAX_NUMBER,
  MIN_NUMBER,
  opSign,
  rangeValues,
  validateScope,
  type Op,
  type Range,
  type Scope,
  type ScopeProblem,
} from '../../math-engine'
import type { VisualKind } from '../../profiles'
import { useApp, useProfile } from '../state/context'
import { Segmented } from './basics'

export function OpToggle() {
  const { updateProfile } = useApp()
  const { op } = useProfile()
  return (
    <div role="group" aria-label="Działanie" className="grid grid-cols-2 gap-3">
      {(['mul', 'div'] as const).map((value) => (
        <button
          key={value}
          type="button"
          data-op={value}
          aria-pressed={op === value}
          aria-label={value === 'mul' ? 'Mnożenie' : 'Dzielenie'}
          className={`brick text-2xl ${op === value ? 'brick-op' : 'brick-plain'}`}
          onClick={() => updateProfile((p) => ({ ...p, op: value }))}
        >
          A{opSign(value)}B
        </button>
      ))}
    </div>
  )
}

const NUMBERS = rangeValues({ from: MIN_NUMBER, to: MAX_NUMBER })

function RangePicker({ label, value, onChange }: { label: string; value: Range; onChange: (r: Range) => void }) {
  const select = (part: keyof Range, name: string) => (
    <label className="flex flex-1 items-center gap-2">
      <span>{name}</span>
      <select
        aria-label={`${label}: ${name}`}
        value={value[part]}
        onChange={(e) => {
          const n = Number(e.target.value)
          onChange(
            part === 'from' ? { from: n, to: Math.max(n, value.to) } : { from: Math.min(n, value.from), to: n },
          )
        }}
      >
        {NUMBERS.map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
    </label>
  )
  return (
    <div>
      <div className="mb-1 font-semibold">{label}</div>
      <div className="flex gap-3">{select('from', 'od')}{select('to', 'do')}</div>
    </div>
  )
}

const PROBLEMS: Record<ScopeProblem, string> = {
  'bad-range': 'Ten zakres jest nieprawidłowy.',
  'no-tables': 'Wybierz co najmniej jedną tabliczkę.',
  'only-zero-divisor': 'Nie można dzielić przez 0. Wybierz też inną liczbę.',
}

export const scopeProblemText = (op: Op, scope: Scope): string | null => {
  const problem = validateScope(op, scope)
  return problem && PROBLEMS[problem]
}

export function ScopePicker() {
  const { updateProfile } = useApp()
  const { op, settings: { scope } } = useProfile()
  const change = (patch: Partial<Scope>) =>
    updateProfile((p) => ({ ...p, settings: { ...p.settings, scope: { ...p.settings.scope, ...patch } } }))
  const problem = scopeProblemText(op, scope)
  const sign = opSign(op)

  return (
    <div className="grid gap-4">
      <Segmented
        label="Sposób wyboru"
        value={scope.mode}
        options={[{ value: 'range', label: 'Od–do' }, { value: 'tables', label: 'Tabliczki' }]}
        onChange={(mode) => change({ mode })}
      />
      {scope.mode === 'range' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <RangePicker label={op === 'mul' ? 'Pierwsza liczba (A)' : 'Wynik (A)'} value={scope.a} onChange={(a) => change({ a })} />
          <RangePicker label={op === 'mul' ? 'Druga liczba (B)' : 'Dzielnik (B)'} value={scope.b} onChange={(b) => change({ b })} />
        </div>
      ) : (
        <>
          <div role="group" aria-label="Tabliczki" className="chips">
            {NUMBERS.map((n) => {
              const on = scope.tables.includes(n)
              return (
                <button key={n} type="button" className="chip" aria-pressed={on}
                  onClick={() => change({ tables: on ? scope.tables.filter((t) => t !== n) : [...scope.tables, n].sort((x, y) => x - y) })}>
                  {sign}{n}
                </button>
              )
            })}
          </div>
          {op === 'mul'
            ? <RangePicker label="Mnożymy przez" value={scope.b} onChange={(b) => change({ b })} />
            : <RangePicker label="Wynik" value={scope.a} onChange={(a) => change({ a })} />}
        </>
      )}
      <p aria-live="polite" className="font-semibold empty:hidden">{problem}</p>
    </div>
  )
}

const VISUAL_NAMES: Record<VisualKind, string> = { cubes: 'Kostki', array: 'Siatka', groups: 'Grupy', line: 'Oś' }

export function VisualPicker() {
  const { updateProfile } = useApp()
  const { settings: { visual } } = useProfile()
  return (
    <Segmented
      label="Rodzaj obrazka"
      value={visual}
      options={(Object.keys(VISUAL_NAMES) as VisualKind[]).map((value) => ({ value, label: VISUAL_NAMES[value] }))}
      onChange={(value) => updateProfile((p) => ({ ...p, settings: { ...p.settings, visual: value } }))}
    />
  )
}
