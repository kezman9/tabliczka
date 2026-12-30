import { answerOf } from './facts'
import type { Fact, Rng } from './types'

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}

const swapDigits = (n: number) => (n >= 10 && n <= 99 ? (n % 10) * 10 + Math.floor(n / 10) : -1)

function typicalMistakes(f: Fact): number[] {
  const r = answerOf(f)
  if (f.op === 'div') return [r - 1, r + 1, r + 2, r - 2, f.b]
  return [r + f.a, r - f.a, r + f.b, r - f.b, r + 1, r - 1, r + 10, r - 10, swapDigits(r), f.a + f.b]
}

/** Cztery różne, nieujemne odpowiedzi w losowej kolejności. Dokładnie jedna jest poprawna. */
export function makeChoices(f: Fact, rng: Rng): number[] {
  const correct = answerOf(f)
  const wrong = new Set(shuffle(typicalMistakes(f), rng).filter((n) => n >= 0 && n !== correct))
  for (let step = 1; wrong.size < 3; step++) wrong.add(correct + step)
  return shuffle([correct, ...[...wrong].slice(0, 3)], rng)
}
