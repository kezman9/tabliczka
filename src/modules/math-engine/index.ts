export type { Fact, Op, Range, Rng, Scope } from './types'
export type { ScopeProblem } from './facts'
export {
  DEFAULT_SCOPE,
  MAX_NUMBER,
  MIN_NUMBER,
  answerOf,
  commute,
  factKey,
  factText,
  factsInScope,
  isValidFact,
  matrixFact,
  opSign,
  parseFactKey,
  rangeValues,
  scopeText,
  tableFact,
  validateScope,
} from './facts'
export { makeChoices, shuffle } from './choices'
export { explain } from './explain'
