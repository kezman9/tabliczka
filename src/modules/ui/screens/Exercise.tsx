import { useEffect, useRef } from 'react'
import { factToSpeech } from '../../audio'
import { answerOf, explain, factKey, factText } from '../../math-engine'
import { currentQuestion, type SessionKind } from '../../session'
import { Visual } from '../../visualizers'
import { Brick, IconButton } from '../components/basics'
import { Icon } from '../components/Icon'
import { VisualPicker } from '../components/pickers'
import { useApp, useProfile } from '../state/context'
import { go } from '../state/router'
import { useSession } from '../state/useSession'
import { Summary } from './Summary'

const NEXT_AFTER_MS = 1000

export function Exercise({ kind }: { kind: SessionKind }) {
  const { say, stopSpeech, canSpeak, updateProfile } = useApp()
  const { settings } = useProfile()
  const { session, answer, hint, next, restart, restartWrong } = useSession(kind)
  const nextButton = useRef<HTMLButtonElement>(null)

  const question = currentQuestion(session)
  const feedback = session.phase === 'feedback' ? session.answers.at(-1)! : null
  const autoNext = feedback?.correct ?? false
  const needsButton = feedback !== null && !feedback.correct
  const spoken = question && factToSpeech(question.fact)

  useEffect(() => updateProfile((p) => (p.lastKind === kind ? p : { ...p, lastKind: kind })), [kind, updateProfile])

  // W Nauce lektor czyta każde nowe działanie. `say` zmienia się tylko z ustawieniami lektora.
  useEffect(() => {
    if (kind === 'learn' && spoken) say(spoken)
    return stopSpeech
  }, [kind, spoken, session.id, session.index, say, stopSpeech])

  useEffect(() => {
    if (!autoNext) return
    const timer = setTimeout(next, NEXT_AFTER_MS)
    return () => clearTimeout(timer)
  }, [autoNext, session.index, next])

  useEffect(() => {
    if (needsButton) nextButton.current?.focus()
  }, [needsButton])

  if (session.phase === 'done' || !question)
    return <Summary session={session} onRepeat={restart} onRepeatWrong={restartWrong} />

  const { fact, choices } = question
  const correct = answerOf(fact)
  const learn = kind === 'learn'
  const showVisual = learn && (session.hinted || needsButton)
  const { remainingMs, config: { timeLimitMs } } = session

  return (
    <main className="exercise">
      <header className="flex items-center justify-between">
        <IconButton icon="close" label="Zakończ" onClick={() => go('')} />
        <h1 className="text-lg font-semibold">{learn ? 'Nauka' : 'Test'} {session.index + 1} z {session.questions.length}</h1>
        {canSpeak
          ? <IconButton icon="volume" label="Posłuchaj" data-silent onClick={() => say(factToSpeech(fact))} />
          : <span className="w-14" />}
      </header>
      {timeLimitMs !== null && remainingMs !== null && (
        <div className="bar" role="timer" aria-label="Czas na odpowiedź"><i style={{ width: `${(remainingMs / timeLimitMs) * 100}%` }} /></div>
      )}

      <div className="exercise-body">
        <div className="exercise-fact">
          <p className="fact" data-answered={feedback ? true : undefined}>{factText(fact)}{feedback && <> = {correct}</>}</p>
          {showVisual && (
            <>
              <div className="visual-box"><Visual fact={fact} type={settings.visual} /></div>
              <VisualPicker />
            </>
          )}
          {learn && !showVisual && !feedback && (
            <Brick icon="image" onClick={hint}><span>Pokaż obrazek<span className="muted block font-normal">wtedy bez gwiazdki</span></span></Brick>
          )}
        </div>

        <div className="exercise-answers">
          <div role="group" aria-label="Odpowiedzi" className="choices" data-silent>
            {choices.map((choice) => {
              const state = !feedback ? '' : choice === correct ? 'good' : choice === feedback.choice ? 'bad' : 'other'
              return (
                <button key={`${factKey(fact)}-${session.index}-${choice}`} type="button" className="brick brick-plain choice"
                  data-state={state} aria-disabled={feedback !== null} onClick={() => answer(choice)}>
                  {state === 'good' && <Icon name="check" size={30} />}
                  {state === 'bad' && <Icon name="close" size={30} />}
                  {choice}
                </button>
              )
            })}
          </div>
          <div className="feedback" aria-live="polite">
            {feedback?.correct && <p className="text-xl font-bold">Dobrze!</p>}
            {needsButton && (
              <>
                <p className="font-bold">{feedback!.choice === null ? 'Czas minął.' : 'Jeszcze nie.'} {factText(fact)} = {correct}</p>
                {learn && explain(fact).map((line) => <p key={line}>{line}</p>)}
              </>
            )}
          </div>
          {needsButton && <button ref={nextButton} type="button" className="brick brick-op text-xl" onClick={next}>Dalej</button>}
        </div>
      </div>
    </main>
  )
}
