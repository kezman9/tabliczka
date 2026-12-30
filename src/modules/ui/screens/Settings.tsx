import { SPEECH_RATE, type Settings as SettingsData, type Theme } from '../../profiles'
import { Brick, Card, Screen, Segmented, Switch } from '../components/basics'
import { OpToggle, ScopePicker, VisualPicker } from '../components/pickers'
import { ImportButton, downloadProfiles } from '../components/transfer'
import { useApp, useProfile } from '../state/context'
import { TestOptions } from './Setup'

const THEMES: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Jasny' },
  { value: 'dark', label: 'Ciemny' },
  { value: 'system', label: 'System' },
]

function SpeechSettings({ set }: { set: (patch: Partial<SettingsData>) => void }) {
  const { voices, say, canSpeak } = useApp()
  const { settings: { speech } } = useProfile()
  const change = (patch: Partial<SettingsData['speech']>) => set({ speech: { ...speech, ...patch } })
  if (voices.length === 0)
    return <p>Lektor nie działa, bo to urządzenie nie ma polskiego głosu. Możesz go dodać w ustawieniach zamiany tekstu na mowę w systemie.</p>
  return (
    <>
      <Switch label="Lektor" hint="Czyta działania po polsku." checked={speech.enabled} onChange={(enabled) => change({ enabled })} />
      {canSpeak && (
        <>
          <label className="grid gap-1">
            <span>Głos</span>
            <select value={voices.some((v) => v.uri === speech.voiceURI) ? speech.voiceURI! : ''} onChange={(e) => change({ voiceURI: e.target.value || null })}>
              <option value="">Domyślny</option>
              {voices.map((v) => <option key={v.uri} value={v.uri}>{v.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1">
            <span>Tempo: {Math.round(speech.rate * 100)}%</span>
            <input type="range" {...SPEECH_RATE} value={speech.rate} onChange={(e) => change({ rate: Number(e.target.value) })} />
          </label>
          <Brick icon="volume" data-silent onClick={() => say('siedem razy osiem')}>Posłuchaj</Brick>
        </>
      )}
    </>
  )
}

export function Settings() {
  const { state, updateProfile, hasBackup, undoImport } = useApp()
  const profile = useProfile()
  const { settings } = profile
  const set = (patch: Partial<SettingsData>) => updateProfile((p) => ({ ...p, settings: { ...p.settings, ...patch } }))

  return (
    <Screen title="Ustawienia">
      <p className="muted">Dotyczą profilu: {profile.name}</p>
      <div className="settings">
        <Card title="Wygląd">
          <Segmented label="Motyw" value={settings.theme} options={THEMES} onChange={(theme) => set({ theme })} />
          <div>
            <div className="mb-1 font-semibold">Obrazki w Nauce</div>
            <VisualPicker />
          </div>
        </Card>
        <Card title="Dźwięk">
          <SpeechSettings set={set} />
          <Switch label="Efekty dźwiękowe" checked={settings.sfx} onChange={(sfx) => set({ sfx })} />
        </Card>
        <Card title="Zakres liczb"><OpToggle /><ScopePicker /></Card>
        <Card title="Test"><TestOptions /></Card>
        <Card title="Postępy w pliku">
          <Brick icon="download" onClick={() => downloadProfiles([profile])}>Zapisz ten profil</Brick>
          {state.profiles.length > 1 && <Brick icon="download" onClick={() => downloadProfiles(state.profiles)}>Zapisz wszystkie profile</Brick>}
          <ImportButton />
          {hasBackup && <Brick icon="repeat" onClick={undoImport}>Cofnij ostatni import</Brick>}
          {hasBackup && <p className="muted">Cofnięcie przywraca stan sprzed importu, więc późniejsze gwiazdki znikną.</p>}
        </Card>
      </div>
    </Screen>
  )
}
