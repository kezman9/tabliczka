import { describe, expect, it } from 'vitest'
import { DEFAULT_SCOPE, factsInScope, type Fact } from '../math-engine'
import { pickWeighted, progressOf, recordAnswer, starsOf, statsOf, totalStars, type Mastery } from './index'

const f78: Fact = { op: 'mul', a: 7, b: 8 }
const f87: Fact = { op: 'mul', a: 8, b: 7 }
const answer = (m: Mastery, correct: boolean, hinted = false, at = 1) =>
  recordAnswer(m, f78, { correct, hinted, at })

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

describe('gwiazdki', () => {
  it('rosną do 3 i nie dalej', () => {
    let m: Mastery = {}
    for (const expected of [1, 2, 3, 3]) {
      m = answer(m, true)
      expect(starsOf(m, f78)).toBe(expected)
    }
  })
  it('błąd cofa o jedną, ale nie poniżej zera', () => {
    let m = answer(answer({}, true), true)
    m = answer(m, false)
    expect(starsOf(m, f78)).toBe(1)
    expect(starsOf(answer(answer(m, false), false), f78)).toBe(0)
  })
  it('podpowiedź nie daje gwiazdki, a błąd po niej zabiera', () => {
    const m = answer({}, true)
    expect(starsOf(answer(m, true, true), f78)).toBe(1)
    expect(starsOf(answer(m, false, true), f78)).toBe(0)
  })
  it('są osobne dla 7×8 i 8×7 i nie zmieniają starego stanu', () => {
    const before: Mastery = {}
    const after = answer(before, true, false, 42)
    expect(starsOf(after, f87)).toBe(0)
    expect(before).toEqual({})
    expect(statsOf(after, f78)).toEqual({ stars: 1, correct: 1, wrong: 0, lastAt: 42 })
  })
})

describe('postęp', () => {
  it('liczy procent w wybranym zakresie', () => {
    expect(progressOf(answer({}, true), [f78, f87])).toEqual({ earned: 1, max: 6, percent: 16 })
    expect(progressOf({}, [])).toEqual({ earned: 0, max: 0, percent: 0 })
    expect(totalStars(answer(answer({}, true), true))).toBe(2)
  })
})

describe('losowanie', () => {
  const facts = factsInScope('mul', DEFAULT_SCOPE)
  it('nie powtarza działań i nie przekracza puli', () => {
    const picked = pickWeighted(facts, {}, 10, seeded(3))
    expect(new Set(picked).size).toBe(10)
    expect(pickWeighted([f78, f87], {}, 10, seeded(3))).toHaveLength(2)
  })
  it('częściej wybiera słabsze działania', () => {
    const m = answer(answer(answer({}, true), true), true)
    const rng = seeded(5)
    let weak = 0
    for (let i = 0; i < 1000; i++) if (pickWeighted([f78, f87], m, 1, rng)[0] === f87) weak++
    expect(weak).toBeGreaterThan(800)
    expect(weak).toBeLessThan(960)
  })
})
