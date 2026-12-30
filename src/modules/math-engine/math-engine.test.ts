import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SCOPE,
  answerOf,
  commute,
  explain,
  factKey,
  factText,
  factsInScope,
  makeChoices,
  parseFactKey,
  scopeText,
  validateScope,
  type Scope,
} from './index'

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}
const scope = (patch: Partial<Scope>): Scope => ({ ...DEFAULT_SCOPE, ...patch })
const wide = scope({ a: { from: 0, to: 20 }, b: { from: 0, to: 20 } })

describe('zakresy', () => {
  it('domyślnie daje 100 działań dla obu operacji', () => {
    expect(factsInScope('mul', DEFAULT_SCOPE)).toHaveLength(100)
    expect(factsInScope('div', DEFAULT_SCOPE)).toHaveLength(100)
  })
  it('dzielenie jest całkowite, bez dzielenia przez zero, w wybranym zakresie', () => {
    const facts = factsInScope('div', wide)
    expect(facts).toHaveLength(21 * 20)
    for (const f of facts) {
      expect(f.b).toBeGreaterThan(0)
      expect(Number.isInteger(answerOf(f))).toBe(true)
      expect(answerOf(f)).toBeLessThanOrEqual(20)
    }
  })
  it('zakres A to wynik, a B to dzielnik', () => {
    const facts = factsInScope('div', scope({ a: { from: 8, to: 8 }, b: { from: 6, to: 7 } }))
    expect(facts.map(factText)).toEqual(['48÷6', '56÷7'])
  })
  it('filtruje tabliczki i usuwa powtórzenia', () => {
    const s = scope({ mode: 'tables', tables: [8, 7, 7], a: { from: 1, to: 2 }, b: { from: 0, to: 1 } })
    expect(factsInScope('mul', s).map(factText)).toEqual(['7×0', '7×1', '8×0', '8×1'])
    expect(factsInScope('div', s).map(factText)).toEqual(['7÷7', '14÷7', '8÷8', '16÷8'])
  })
  it('nazywa problem z zakresem', () => {
    expect(validateScope('mul', DEFAULT_SCOPE)).toBeNull()
    expect(validateScope('mul', scope({ a: { from: 5, to: 2 } }))).toBe('bad-range')
    expect(validateScope('mul', scope({ b: { from: 1, to: 21 } }))).toBe('bad-range')
    expect(validateScope('mul', scope({ mode: 'tables' }))).toBe('no-tables')
    expect(validateScope('div', scope({ b: { from: 0, to: 0 } }))).toBe('only-zero-divisor')
    expect(validateScope('div', scope({ mode: 'tables', tables: [0] }))).toBe('only-zero-divisor')
  })
  it('opisuje zakres', () => {
    expect(scopeText('mul', scope({ mode: 'tables', tables: [8, 6] }))).toBe('×6, ×8')
    expect(scopeText('div', DEFAULT_SCOPE)).toBe('dzielnik 1–10, wynik 1–10')
  })
})

describe('klucze', () => {
  it('odtwarza każde działanie', () => {
    for (const op of ['mul', 'div'] as const)
      for (const f of factsInScope(op, wide)) expect(parseFactKey(factKey(f))).toEqual(f)
  })
  it('odrzuca błędne klucze', () => {
    for (const key of ['div:5:0', 'div:57:7', 'mul:21:1', 'mul:07:8', 'add:1:1', '', '__proto__'])
      expect(parseFactKey(key)).toBeNull()
  })
})

describe('przemienność i wyjaśnienia', () => {
  it('zamienia tylko mnożenie różnych liczb', () => {
    expect(commute({ op: 'mul', a: 7, b: 8 })).toEqual({ op: 'mul', a: 8, b: 7 })
    expect(commute({ op: 'mul', a: 7, b: 7 })).toBeNull()
    expect(commute({ op: 'div', a: 56, b: 7 })).toBeNull()
  })
  it('wyjaśnia wynik', () => {
    expect(explain({ op: 'mul', a: 7, b: 8 })).toEqual(['7×7 = 49, a 49 + 7 = 56', '8×7 to też 56'])
    expect(explain({ op: 'mul', a: 6, b: 3 })[0]).toBe('6×3 = 6 + 6 + 6 = 18')
    expect(explain({ op: 'mul', a: 3, b: 9 })[0]).toBe('3×9 = 9 + 9 + 9 = 27')
    expect(explain({ op: 'mul', a: 0, b: 5 })[0]).toContain('razy 0')
    expect(explain({ op: 'div', a: 56, b: 7 })).toEqual(['56÷7 = 8, bo 8×7 = 56'])
  })
})

describe('odpowiedzi do wyboru', () => {
  it('zawsze są 4 różne, nieujemne i jedna poprawna', () => {
    const rng = seeded(1)
    for (const op of ['mul', 'div'] as const)
      for (const f of factsInScope(op, wide)) {
        const choices = makeChoices(f, rng)
        expect(new Set(choices).size).toBe(4)
        expect(choices).toHaveLength(4)
        expect(choices).toContain(answerOf(f))
        expect(choices.every((n) => Number.isInteger(n) && n >= 0)).toBe(true)
      }
  })
  it('poprawna odpowiedź trafia na każde miejsce', () => {
    const rng = seeded(7)
    const places = new Set(
      Array.from({ length: 100 }, () => makeChoices({ op: 'mul', a: 7, b: 8 }, rng).indexOf(56)),
    )
    expect(places.size).toBe(4)
  })
})
