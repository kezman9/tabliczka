import { useEffect, useState } from 'react'
import { factWithAnswerToSpeech } from '../../audio'
import { answerOf, commute, explain, factText, type Fact } from '../../math-engine'
import { starsOf } from '../../mastery'
import { Visual } from '../../visualizers'
import { useApp, useProfile } from '../state/context'
import { Brick, Stars } from './basics'
import { Dialog } from './Dialog'
import { VisualPicker } from './pickers'

export function FactDialog({ fact: initial, onClose }: { fact: Fact; onClose: () => void }) {
  const { canSpeak, say, stopSpeech } = useApp()
  const { mastery, settings } = useProfile()
  const [fact, setFact] = useState(initial)
  const other = commute(fact)
  useEffect(() => stopSpeech, [stopSpeech])

  return (
    <Dialog title={`${factText(fact)} = ${answerOf(fact)}`} onClose={onClose}>
      <Stars count={starsOf(mastery, fact)} />
      <div className="visual-box"><Visual fact={fact} type={settings.visual} /></div>
      <VisualPicker />
      <p>{explain(fact)[0]}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {canSpeak && <Brick icon="volume" data-silent onClick={() => say(factWithAnswerToSpeech(fact, answerOf(fact)))}>Posłuchaj</Brick>}
        {other && <Brick icon="repeat" onClick={() => setFact(other)}>To samo co {factText(other)}</Brick>}
      </div>
    </Dialog>
  )
}
