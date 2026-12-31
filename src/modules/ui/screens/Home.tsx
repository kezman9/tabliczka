import { factsInScope, scopeText } from '../../math-engine'
import { progressOf } from '../../mastery'
import { Avatar } from '../../profiles/avatars'
import { Brick, PolanaLink, ProgressBar } from '../components/basics'
import { Icon } from '../components/Icon'
import { OpToggle, scopeProblemText } from '../components/pickers'
import { useApp, useProfile } from '../state/context'
import { go } from '../state/router'

export function Home() {
  const { warning } = useApp()
  const { name, avatarId, op, mastery, settings: { scope }, lastKind } = useProfile()
  const progress = progressOf(mastery, factsInScope(op, scope))
  const problem = scopeProblemText(op, scope)
  const route = lastKind === 'learn' ? 'nauka' : 'test'

  return (
    <main className="screen home">
      <h1 className="sr-only">Tabliczka mnożenia</h1>
      <div className="grid content-start gap-4">
        {warning && <p role="alert" className="card font-semibold">{warning}</p>}
        <div className="flex items-center gap-2">
          <PolanaLink />
          <button type="button" className="profile-button min-w-0" onClick={() => go('profile')}>
            <Avatar id={avatarId} size={64} decorative />
            <span className="min-w-0 flex-1 truncate text-2xl font-bold">{name}</span>
            <span className="muted">Profile</span>
          </button>
        </div>
        <OpToggle />
        <div className="grid gap-1.5">
          <div className="flex justify-between gap-2 font-semibold">
            <span>{op === 'mul' ? 'Mnożenie' : 'Dzielenie'}</span>
            <span>{progress.percent}%</span>
          </div>
          <ProgressBar percent={progress.percent} label="Postęp" />
          <span className="muted">Gwiazdki: {progress.earned} z {progress.max}</span>
        </div>
      </div>
      <div className="grid content-start gap-4">
        <button type="button" className="brick brick-star quick" onClick={() => go(problem ? route : `${route}/start`)}>
          <span className="flex items-center gap-2 text-3xl font-bold"><Icon name="play" size={32} />Szybki start</span>
          <span>{lastKind === 'learn' ? 'Nauka' : 'Test'}: {scopeText(op, scope)}</span>
        </button>
        <nav aria-label="Ekrany" className="grid grid-cols-2 gap-3">
          <Brick icon="table" onClick={() => go('tablice')}>Tablice</Brick>
          <Brick icon="bulb" onClick={() => go('nauka')}>Nauka</Brick>
          <Brick icon="clock" onClick={() => go('test')}>Test</Brick>
          <Brick icon="sliders" onClick={() => go('ustawienia')}>Ustawienia</Brick>
        </nav>
      </div>
    </main>
  )
}
