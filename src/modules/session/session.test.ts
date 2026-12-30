import { describe, expect, it } from 'vitest'
import { DEFAULT_SCOPE, answerOf, factKey, type Scope } from '../math-engine'
import {
  createSession,
  currentQuestion,
  reduceSession,
  repeatWrong,
  summarize,
  toTestResult,
  type SessionConfig,
  type SessionState,
} from './index'

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}
const rng = seeded(11)
const make = (patch: Partial<SessionConfig> = {}) =>
  createSession('s1', { kind: 'learn', op: 'mul', scope: DEFAULT_SCOPE, length: 10, timeLimitMs: null, ...patch }, {}, rng)
const reply = (s: SessionState, good: boolean) => {
  const q = currentQuestion(s)!
  const right = answerOf(q.fact)
  const choice = good ? right : q.choices.find((c) => c !== right)!
  return reduceSession(s, { type: 'answer', choice, rng })
}
const next = (s: SessionState) => reduceSession(s, { type: 'next' })
const small: Scope = { ...DEFAULT_SCOPE, a: { from: 7, to: 7 }, b: { from: 1, to: 3 } }

describe('sesja', () => {
  it('ma 10 różnych działań', () => {
    const s = make()
    expect(new Set(s.questions.map((q) => factKey(q.fact))).size).toBe(10)
  })
  it('mały zakres powtarza działania, ale nie jedno po drugim', () => {
    for (let i = 0; i < 50; i++) {
      const keys = make({ scope: small }).questions.map((q) => factKey(q.fact))
      expect(keys).toHaveLength(10)
      keys.slice(1).forEach((k, j) => expect(k).not.toBe(keys[j]))
    }
  })
  it('pusty zakres od razu się kończy', () => {
    expect(make({ op: 'div', scope: { ...DEFAULT_SCOPE, b: { from: 0, to: 0 } } }).phase).toBe('done')
  })
  it('druga odpowiedź na to samo pytanie nic nie zmienia', () => {
    const s = reply(make(), true)
    expect(reply(s, false)).toBe(s)
    expect(next(make()).index).toBe(0)
  })
})

describe('nauka', () => {
  it('błędne działanie wraca raz, po dwóch innych', () => {
    let s = reply(make(), false)
    const key = factKey(s.questions[0]!.fact)
    expect(s.questions).toHaveLength(11)
    expect(s.questions[3]).toMatchObject({ retry: true })
    expect(factKey(s.questions[3]!.fact)).toBe(key)
    s = reply(next(reply(next(reply(next(s), true)), true)), false)
    expect(s.questions).toHaveLength(11)
    expect(s.answers.at(-1)).toMatchObject({ retry: true, correct: false })
  })
  it('podpowiedź dotyczy tylko jednego pytania', () => {
    const s = reply(reduceSession(make(), { type: 'hint' }), true)
    expect(s.answers[0]!.hinted).toBe(true)
    expect(next(s).hinted).toBe(false)
  })
})

describe('test', () => {
  const test = (patch = {}) => make({ kind: 'test', ...patch })
  it('nie ma podpowiedzi ani powrotów', () => {
    expect(reduceSession(test(), { type: 'hint' }).hinted).toBe(false)
    expect(reply(test(), false).questions).toHaveLength(10)
  })
  it('koniec czasu to błąd, a następne pytanie ma pełny czas', () => {
    let s = reduceSession(test({ timeLimitMs: 1000 }), { type: 'tick', elapsedMs: 400, rng })
    expect(s).toMatchObject({ phase: 'asking', remainingMs: 600 })
    s = reduceSession(s, { type: 'tick', elapsedMs: 700, rng })
    expect(s.answers[0]).toMatchObject({ choice: null, correct: false })
    expect(reduceSession(s, { type: 'tick', elapsedMs: 700, rng })).toBe(s)
    expect(next(s).remainingMs).toBe(1000)
  })
  it('bez limitu czas nic nie zmienia', () => {
    const s = test()
    expect(reduceSession(s, { type: 'tick', elapsedMs: 99999, rng })).toBe(s)
  })
  it('podsumowuje i powtarza tylko błędne', () => {
    let s = test()
    for (let i = 0; i < 10; i++) s = next(reply(s, i >= 2))
    expect(s.phase).toBe('done')
    expect(summarize(s)).toEqual({ correct: 8, wrong: 2, total: 10, percent: 80 })
    expect(toTestResult(s, 5)).toMatchObject({ id: 's1', at: 5, correct: 8, total: 10 })
    const again = repeatWrong('s2', s, rng)!
    expect(again.questions.map((q) => q.fact)).toEqual(s.answers.slice(0, 2).map((a) => a.fact))
  })
  it('bez błędów nie ma czego powtarzać', () => {
    expect(repeatWrong('s2', reply(make(), true), rng)).toBeNull()
  })
  it('powtórka w nauce nie poprawia wyniku', () => {
    let s = make()
    s = next(reply(s, false))
    while (s.phase !== 'done') s = next(reply(s, true))
    expect(s.answers).toHaveLength(11)
    expect(summarize(s)).toMatchObject({ correct: 9, wrong: 1, total: 10 })
  })
})
