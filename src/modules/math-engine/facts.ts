import type { Fact, Op, Range, Scope } from './types'

export const MIN_NUMBER = 0
export const MAX_NUMBER = 20

export const DEFAULT_SCOPE: Scope = {
  mode: 'range',
  a: { from: 1, to: 10 },
  b: { from: 1, to: 10 },
  tables: [],
}

export const factKey = (f: Fact): string => `${f.op}:${f.a}:${f.b}`

const isFactor = (n: number) => Number.isInteger(n) && n >= MIN_NUMBER && n <= MAX_NUMBER

export function isValidFact(f: Fact): boolean {
  if (f.op === 'mul') return isFactor(f.a) && isFactor(f.b)
  return isFactor(f.b) && f.b !== 0 && isFactor(f.a / f.b)
}

export function parseFactKey(key: string): Fact | null {
  const match = /^(mul|div):(\d{1,3}):(\d{1,2})$/.exec(key)
  if (!match) return null
  const fact: Fact = { op: match[1] as Op, a: Number(match[2]), b: Number(match[3]) }
  return isValidFact(fact) && factKey(fact) === key ? fact : null
}

export const answerOf = (f: Fact): number => (f.op === 'mul' ? f.a * f.b : f.a / f.b)

export const opSign = (op: Op): string => (op === 'mul' ? '×' : '÷')

export const factText = (f: Fact): string => `${f.a}${opSign(f.op)}${f.b}`

/** Działanie z liczbą tabliczki i drugą liczbą: 7×n albo (7n)÷7. */
export const tableFact = (op: Op, table: number, n: number): Fact =>
  op === 'mul' ? { op, a: table, b: n } : { op, a: table * n, b: table }

/** Pole macierzy: wiersz × kolumna albo (wiersz · kolumna) ÷ kolumna. Null dla dzielenia przez 0. */
export function matrixFact(op: Op, row: number, col: number): Fact | null {
  if (op === 'mul') return { op, a: row, b: col }
  return col === 0 ? null : { op, a: row * col, b: col }
}

/** Druga strona przemienności. Null, gdy nic nowego nie wnosi (7×7) lub dla dzielenia. */
export const commute = (f: Fact): Fact | null =>
  f.op === 'mul' && f.a !== f.b ? { op: 'mul', a: f.b, b: f.a } : null

export function rangeValues({ from, to }: Range): number[] {
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i)
}

export function factsInScope(op: Op, scope: Scope): Fact[] {
  const facts =
    scope.mode === 'tables'
      ? [...new Set(scope.tables)]
          .sort((x, y) => x - y)
          .flatMap((t) => rangeValues(op === 'mul' ? scope.b : scope.a).map((n) => tableFact(op, t, n)))
      : rangeValues(scope.a).flatMap((row) =>
          rangeValues(scope.b).flatMap((col) => matrixFact(op, row, col) ?? []),
        )
  return facts.filter(isValidFact)
}

export type ScopeProblem = 'bad-range' | 'no-tables' | 'only-zero-divisor'

const isValidRange = (r: Range) => isFactor(r.from) && isFactor(r.to) && r.from <= r.to

export function validateScope(op: Op, scope: Scope): ScopeProblem | null {
  if (!isValidRange(scope.a) || !isValidRange(scope.b)) return 'bad-range'
  if (scope.mode === 'tables' && !scope.tables.some(isFactor)) return 'no-tables'
  return factsInScope(op, scope).length === 0 ? 'only-zero-divisor' : null
}

export function scopeText(op: Op, scope: Scope): string {
  const range = (r: Range) => (r.from === r.to ? `${r.from}` : `${r.from}–${r.to}`)
  if (scope.mode === 'tables') {
    const tables = [...new Set(scope.tables)].sort((x, y) => x - y)
    return tables.length ? tables.map((t) => `${opSign(op)}${t}`).join(', ') : 'brak tabliczek'
  }
  return op === 'mul'
    ? `${range(scope.a)} × ${range(scope.b)}`
    : `dzielnik ${range(scope.b)}, wynik ${range(scope.a)}`
}
