import { scopeText } from '../../math-engine'
import { TEST_LENGTHS, TIMER_SECONDS, type Settings } from '../../profiles'
import type { SessionKind } from '../../session'
import { Brick, Card, Screen, Segmented, Switch } from '../components/basics'
import { OpToggle, ScopePicker, scopeProblemText } from '../components/pickers'
import { useApp, useProfile } from '../state/context'
import { go } from '../state/router'

export function TestOptions() {
  const { updateProfile } = useApp()
  const { settings } = useProfile()
  const set = (patch: Partial<Settings>) =>
    updateProfile((p) => ({ ...p, settings: { ...p.settings, ...patch } }))
  const { min, max, step } = TIMER_SECONDS
  return (
    <>
      <div>
        <div className="mb-1 font-semibold">Liczba pytań</div>
        <Segmented label="Liczba pytań" value={settings.testLength} onChange={(testLength) => set({ testLength })}
          options={TEST_LENGTHS.map((n) => ({ value: n as number, label: n }))} />
      </div>
      <Switch label="Czas na odpowiedź" hint="Gdy czas się skończy, pytanie jest błędne." checked={settings.timer.enabled}
        onChange={(enabled) => set({ timer: { ...settings.timer, enabled } })} />
      {settings.timer.enabled && (
        <label className="flex items-center justify-between gap-3">
          <span>Sekundy na pytanie</span>
          <select className="!w-28" value={settings.timer.seconds} onChange={(e) => set({ timer: { ...settings.timer, seconds: Number(e.target.value) } })}>
            {Array.from({ length: (max - min) / step + 1 }, (_, i) => min + i * step).map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
      )}
    </>
  )
}

export function Setup({ kind }: { kind: SessionKind }) {
  const { op, settings: { scope }, history } = useProfile()
  const problem = scopeProblemText(op, scope)
  const recent = history.slice(-5).reverse()
  return (
    <Screen title={kind === 'learn' ? 'Nauka' : 'Test'}>
      <OpToggle />
      <Card title="Co ćwiczymy?"><ScopePicker /></Card>
      {kind === 'test' && <Card title="Test"><TestOptions /></Card>}
      <Brick tone="star" icon="play" className="text-2xl" disabled={problem !== null} onClick={() => go(`${kind === 'learn' ? 'nauka' : 'test'}/start`)}>
        Zaczynamy
      </Brick>
      {kind === 'test' && recent.length > 0 && (
        <Card title="Ostatnie testy">
          <ul>
            {recent.map((r) => (
              <li key={r.id} className="list-line">
                <span>
                  {scopeText(r.op, r.scope)}
                  <span className="muted block">{new Date(r.at).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' })}</span>
                </span>
                <b>{r.correct} z {r.total}</b>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Screen>
  )
}
