import { answerOf, commute, factText } from './facts'
import type { Fact } from './types'

/** Krótkie wyjaśnienia wyniku, od najważniejszego. */
export function explain(f: Fact): string[] {
  const r = answerOf(f)
  if (f.op === 'div') {
    if (f.a === 0) return [`0 podzielone na równe części to zawsze 0.`]
    return [`${f.a}÷${f.b} = ${r}, bo ${r}×${f.b} = ${f.a}`]
  }

  const lines: string[] = []
  if (f.a === 0 || f.b === 0) lines.push('Każda liczba razy 0 to 0.')
  else if (f.a === 1 || f.b === 1) lines.push('Liczba razy 1 się nie zmienia.')
  else if (f.b <= 5) lines.push(`${factText(f)} = ${Array(f.b).fill(f.a).join(' + ')} = ${r}`)
  else if (f.a <= 5) lines.push(`${factText(f)} = ${Array(f.a).fill(f.b).join(' + ')} = ${r}`)
  else {
    const before = f.a * (f.b - 1)
    lines.push(`${f.a}×${f.b - 1} = ${before}, a ${before} + ${f.a} = ${r}`)
  }
  const other = commute(f)
  if (other) lines.push(`${factText(other)} to też ${r}`)
  return lines
}
