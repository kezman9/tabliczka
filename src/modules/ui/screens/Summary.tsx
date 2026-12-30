import { useState } from 'react'
import { answerOf, factText, type Fact } from '../../math-engine'
import { summarize, type SessionState } from '../../session'
import { Brick, Card, ProgressBar } from '../components/basics'
import { FactDialog } from '../components/FactDialog'
import { Icon } from '../components/Icon'
import { go } from '../state/router'

export function Summary({ session, onRepeat, onRepeatWrong }: {
  session: SessionState
  onRepeat: () => void
  onRepeatWrong: () => void
}) {
  const [open, setOpen] = useState<Fact | null>(null)
  const { correct, wrong, percent, total } = summarize(session)
  if (total === 0)
    return (
      <main className="screen">
        <h1 className="text-2xl font-bold">W tym zakresie nie ma działań</h1>
        <p>Wybierz inne liczby.</p>
        <Brick tone="star" onClick={() => go(session.config.kind === 'learn' ? 'nauka' : 'test')}>Zmień zakres</Brick>
      </main>
    )
  return (
    <main className="screen summary">
      <div className="grid content-start gap-4">
        <h1 className="text-3xl font-bold">{session.config.kind === 'learn' ? 'Koniec rundy' : 'Koniec testu'}</h1>
        <div className="grid grid-cols-2 gap-3">
          <p className="tally" data-state="good"><b>{correct}</b><span className="flex items-center gap-1"><Icon name="check" size={18} />Poprawnych</span></p>
          <p className="tally" data-state="bad"><b>{wrong}</b><span className="flex items-center gap-1"><Icon name="close" size={18} />Błędnych</span></p>
        </div>
        <div className="grid gap-1.5">
          <div className="flex justify-between font-semibold"><span>Wynik</span><span>{percent}%</span></div>
          <ProgressBar percent={percent} label="Wynik" />
        </div>
        {wrong > 0 && <Brick tone="star" icon="repeat" onClick={onRepeatWrong}>Powtórz tylko błędne</Brick>}
        <Brick tone={wrong > 0 ? 'plain' : 'star'} icon="play" onClick={onRepeat}>Powtórz</Brick>
        <Brick icon="home" onClick={() => go('')}>Start</Brick>
      </div>
      <Card title="Lista odpowiedzi">
        <ul>
          {session.answers.map((a, i) => (
            <li key={i}>
              <button type="button" className="row" onClick={() => setOpen(a.fact)}>
                <span>
                  <span className="text-xl font-semibold">{factText(a.fact)} = {answerOf(a.fact)}</span>
                  {(a.retry || a.hinted) && <span className="muted block">{a.retry ? 'powtórka' : 'z obrazkiem'}</span>}
                </span>
                <span className="answer-mark" data-state={a.correct ? 'good' : 'bad'}>
                  {a.correct ? 'dobrze' : a.choice === null ? 'koniec czasu' : `wybrane ${a.choice}`}
                  <Icon name={a.correct ? 'check' : 'close'} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Card>
      {open && <FactDialog fact={open} onClose={() => setOpen(null)} />}
    </main>
  )
}
