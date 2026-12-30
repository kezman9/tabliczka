import { factKey, type Fact, type Rng } from '../math-engine'

export const MAX_STARS = 3

export interface FactStats {
  stars: number
  correct: number
  wrong: number
  /** Czas ostatniej odpowiedzi (ms). Rozstrzyga scalanie przy imporcie. */
  lastAt: number
}

/** Klucz: factKey. Brak wpisu oznacza działanie jeszcze niećwiczone. */
export type Mastery = Readonly<Record<string, FactStats>>

export interface AnswerInfo {
  correct: boolean
  hinted: boolean
  at: number
}

const EMPTY: FactStats = { stars: 0, correct: 0, wrong: 0, lastAt: 0 }

export const statsOf = (mastery: Mastery, fact: Fact): FactStats => mastery[factKey(fact)] ?? EMPTY
export const starsOf = (mastery: Mastery, fact: Fact): number => statsOf(mastery, fact).stars

export function recordAnswer(mastery: Mastery, fact: Fact, info: AnswerInfo): Mastery {
  const old = statsOf(mastery, fact)
  const change = info.correct ? (info.hinted ? 0 : 1) : -1
  return {
    ...mastery,
    [factKey(fact)]: {
      stars: Math.min(MAX_STARS, Math.max(0, old.stars + change)),
      correct: old.correct + (info.correct ? 1 : 0),
      wrong: old.wrong + (info.correct ? 0 : 1),
      lastAt: info.at,
    },
  }
}

export interface Progress {
  earned: number
  max: number
  percent: number
}

/** Procent zaokrąglamy w dół, żeby 100% oznaczało komplet gwiazdek. */
export function progressOf(mastery: Mastery, facts: readonly Fact[]): Progress {
  const earned = facts.reduce((sum, f) => sum + starsOf(mastery, f), 0)
  const max = facts.length * MAX_STARS
  return { earned, max, percent: max === 0 ? 0 : Math.floor((earned / max) * 100) }
}

export const totalStars = (mastery: Mastery): number =>
  Object.values(mastery).reduce((sum, s) => sum + s.stars, 0)

const WEIGHTS = [8, 5, 3, 1]

/** Losuje różne działania. Im mniej gwiazdek, tym większa szansa. */
export function pickWeighted(
  facts: readonly Fact[],
  mastery: Mastery,
  count: number,
  rng: Rng,
): Fact[] {
  const pool = facts.map((fact) => ({ fact, weight: WEIGHTS[starsOf(mastery, fact)] ?? 1 }))
  const picked: Fact[] = []
  while (picked.length < count && pool.length > 0) {
    let roll = rng() * pool.reduce((sum, p) => sum + p.weight, 0)
    let i = 0
    while (i < pool.length - 1 && (roll -= pool[i]!.weight) >= 0) i++
    picked.push(pool.splice(i, 1)[0]!.fact)
  }
  return picked
}
