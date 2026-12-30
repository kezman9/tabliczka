import type { Fact } from '../math-engine'

const UNITS = [
  'zero', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć', 'dziesięć',
  'jedenaście', 'dwanaście', 'trzynaście', 'czternaście', 'piętnaście', 'szesnaście', 'siedemnaście',
  'osiemnaście', 'dziewiętnaście',
]
const TENS = [
  '', '', 'dwadzieścia', 'trzydzieści', 'czterdzieści', 'pięćdziesiąt', 'sześćdziesiąt', 'siedemdziesiąt',
  'osiemdziesiąt', 'dziewięćdziesiąt',
]
const HUNDREDS = [
  '', 'sto', 'dwieście', 'trzysta', 'czterysta', 'pięćset', 'sześćset', 'siedemset', 'osiemset', 'dziewięćset',
]
/** Dopełniacz po „przez” ma formę biernika, inną niż mianownik tylko dla 1. */
const DIVISOR: Record<number, string> = { 1: 'jeden' }

/** Liczebnik główny dla 0–999. */
export function numberToWords(n: number): string {
  if (n < 20) return UNITS[n]!
  const rest = n % 100
  const parts = [HUNDREDS[Math.floor(n / 100)]!]
  if (rest >= 20) parts.push(TENS[Math.floor(rest / 10)]!, rest % 10 ? UNITS[rest % 10]! : '')
  else if (rest > 0) parts.push(UNITS[rest]!)
  return parts.filter(Boolean).join(' ')
}

export function factToSpeech(f: Fact): string {
  const link = f.op === 'mul' ? 'razy' : 'podzielić przez'
  return `${numberToWords(f.a)} ${link} ${numberToWords(f.b)}`
}

export const factWithAnswerToSpeech = (f: Fact, answer: number): string =>
  `${factToSpeech(f)} równa się ${numberToWords(answer)}`
