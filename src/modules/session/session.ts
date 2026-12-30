import {
  answerOf,
  factKey,
  factsInScope,
  makeChoices,
  type Fact,
  type Op,
  type Rng,
  type Scope,
} from '../math-engine'
import { pickWeighted, type Mastery } from '../mastery'

export type SessionKind = 'learn' | 'test'

export const LEARN_LENGTH = 10
/** Błędne działanie wraca po tylu innych pytaniach. */
const RETRY_GAP = 2

export interface SessionConfig {
  kind: SessionKind
  op: Op
  scope: Scope
  length: number
  /** Limit na pytanie. Null: bez limitu. */
  timeLimitMs: number | null
}

export interface Question {
  fact: Fact
  choices: number[]
  /** Powtórka błędnego działania w tej samej rundzie. Nie zmienia gwiazdek. */
  retry: boolean
}

export interface Answer {
  fact: Fact
  /** Null: skończył się czas. */
  choice: number | null
  correct: boolean
  hinted: boolean
  retry: boolean
}

export interface SessionState {
  id: string
  config: SessionConfig
  questions: Question[]
  index: number
  phase: 'asking' | 'feedback' | 'done'
  hinted: boolean
  remainingMs: number | null
  answers: Answer[]
}

export type SessionEvent =
  | { type: 'hint' }
  | { type: 'answer'; choice: number; rng: Rng }
  | { type: 'tick'; elapsedMs: number; rng: Rng }
  | { type: 'next' }

function fillQueue(pool: readonly Fact[], mastery: Mastery, length: number, rng: Rng): Fact[] {
  const queue: Fact[] = []
  while (pool.length > 0 && queue.length < length) {
    const batch = pickWeighted(pool, mastery, pool.length, rng)
    const last = queue.at(-1)
    if (last && batch.length > 1 && factKey(batch[0]!) === factKey(last)) batch.push(batch.shift()!)
    queue.push(...batch.slice(0, length - queue.length))
  }
  return queue
}

function start(id: string, config: SessionConfig, facts: Fact[], rng: Rng): SessionState {
  return {
    id,
    config,
    questions: facts.map((fact) => ({ fact, choices: makeChoices(fact, rng), retry: false })),
    index: 0,
    phase: facts.length > 0 ? 'asking' : 'done',
    hinted: false,
    remainingMs: config.timeLimitMs,
    answers: [],
  }
}

export function createSession(
  id: string,
  config: SessionConfig,
  mastery: Mastery,
  rng: Rng,
): SessionState {
  const pool = factsInScope(config.op, config.scope)
  return start(id, config, fillQueue(pool, mastery, config.length, rng), rng)
}

/** Nowa sesja tylko z działań, w których był błąd. Null, gdy nie ma czego powtarzać. */
export function repeatWrong(id: string, previous: SessionState, rng: Rng): SessionState | null {
  const wrong = new Map(
    previous.answers.filter((a) => !a.correct).map((a) => [factKey(a.fact), a.fact]),
  )
  return wrong.size > 0 ? start(id, previous.config, [...wrong.values()], rng) : null
}

export const currentQuestion = (s: SessionState): Question | undefined => s.questions[s.index]

function submit(s: SessionState, choice: number | null, rng: Rng): SessionState {
  const question = currentQuestion(s)
  if (!question) return s
  const { fact, retry } = question
  const correct = choice === answerOf(fact)
  const questions = [...s.questions]
  if (s.config.kind === 'learn' && !correct && !retry) {
    const at = Math.min(s.index + 1 + RETRY_GAP, questions.length)
    questions.splice(at, 0, { fact, choices: makeChoices(fact, rng), retry: true })
  }
  return {
    ...s,
    questions,
    phase: 'feedback',
    answers: [...s.answers, { fact, choice, correct, hinted: s.hinted, retry }],
  }
}

/** Czysta maszyna stanów. Zdarzenie niepasujące do fazy nic nie zmienia. */
export function reduceSession(s: SessionState, event: SessionEvent): SessionState {
  if (event.type === 'next') {
    if (s.phase !== 'feedback') return s
    const index = s.index + 1
    return {
      ...s,
      index,
      phase: index < s.questions.length ? 'asking' : 'done',
      hinted: false,
      remainingMs: s.config.timeLimitMs,
    }
  }
  if (s.phase !== 'asking') return s
  switch (event.type) {
    case 'hint':
      return s.config.kind === 'learn' && !s.hinted ? { ...s, hinted: true } : s
    case 'answer':
      return submit(s, event.choice, event.rng)
    case 'tick': {
      if (s.remainingMs === null) return s
      const remainingMs = Math.max(0, s.remainingMs - event.elapsedMs)
      const next = { ...s, remainingMs }
      return remainingMs === 0 ? submit(next, null, event.rng) : next
    }
  }
}

export interface SessionSummary {
  correct: number
  wrong: number
  total: number
  percent: number
}

/** Wynik z pierwszych odpowiedzi. Powtórki w rundzie go nie poprawiają. */
export function summarize(s: SessionState): SessionSummary {
  const first = s.answers.filter((a) => !a.retry)
  const correct = first.filter((a) => a.correct).length
  const total = first.length
  return { correct, wrong: total - correct, total, percent: total ? Math.round((correct / total) * 100) : 0 }
}

export interface TestResult {
  id: string
  op: Op
  scope: Scope
  at: number
  correct: number
  total: number
}

export function toTestResult(s: SessionState, at: number): TestResult {
  const { correct, total } = summarize(s)
  return { id: s.id, op: s.config.op, scope: s.config.scope, at, correct, total }
}
