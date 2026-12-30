import { useCallback, useEffect, useRef, useState } from 'react'
import { recordAnswer } from '../../mastery'
import { addToHistory } from '../../profiles'
import {
  LEARN_LENGTH,
  createSession,
  reduceSession,
  repeatWrong,
  toTestResult,
  type SessionEvent,
  type SessionKind,
  type SessionState,
} from '../../session'
import { newId, useApp, useProfile } from './context'

const TICK_MS = 100

/** Łączy czystą sesję z zegarem, dźwiękiem i zapisem postępu. */
export function useSession(kind: SessionKind) {
  const { updateProfile, sfx, rng } = useApp()
  const profile = useProfile()

  const create = () => {
    const { settings, op, mastery } = profile
    return createSession(
      newId(),
      {
        kind,
        op,
        scope: settings.scope,
        length: kind === 'learn' ? LEARN_LENGTH : settings.testLength,
        timeLimitMs: kind === 'test' && settings.timer.enabled ? settings.timer.seconds * 1000 : null,
      },
      mastery,
      rng,
    )
  }
  const [session, setSession] = useState(create)
  const latest = useRef(session)
  /** Powtórka samych błędów nie trafia do historii testów. */
  const isRepeat = useRef(false)

  const replace = (next: SessionState, repeat: boolean) => {
    latest.current = next
    isRepeat.current = repeat
    setSession(next)
  }

  const send = useCallback(
    (event: SessionEvent) => {
      const before = latest.current
      const after = reduceSession(before, event)
      if (after === before) return
      latest.current = after
      setSession(after)

      if (after.answers.length > before.answers.length) {
        const { fact, correct, hinted, retry } = after.answers.at(-1)!
        sfx(correct ? 'success' : 'error')
        if (!retry)
          updateProfile((p) => ({
            ...p,
            mastery: recordAnswer(p.mastery, fact, { correct, hinted, at: Date.now() }),
          }))
      }
      if (after.phase === 'done' && kind === 'test' && !isRepeat.current)
        updateProfile((p) => ({ ...p, history: addToHistory(p.history, toTestResult(after, Date.now())) }))
    },
    [kind, sfx, updateProfile],
  )

  const running = session.phase === 'asking' && session.config.timeLimitMs !== null
  useEffect(() => {
    if (!running) return
    let last = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      // Schowana aplikacja zatrzymuje czas.
      if (!document.hidden) send({ type: 'tick', elapsedMs: Math.min(now - last, 1000), rng })
      last = now
    }, TICK_MS)
    return () => clearInterval(timer)
  }, [running, session.index, send, rng])

  return {
    session,
    answer: (choice: number) => send({ type: 'answer', choice, rng }),
    hint: () => send({ type: 'hint' }),
    next: useCallback(() => send({ type: 'next' }), [send]),
    restart: () => replace(create(), false),
    restartWrong: () => {
      const next = repeatWrong(newId(), session, rng)
      if (next) replace(next, true)
    },
  }
}
