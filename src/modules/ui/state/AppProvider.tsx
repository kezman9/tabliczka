import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type MouseEvent, type ReactNode } from 'react'
import { browserSpeakerDeps, createSfx, createSpeaker, type Sfx, type SfxName, type Speaker } from '../../audio'
import type { Rng } from '../../math-engine'
import { activeProfile, updateProfile as updateIn, type Profile, type ProfilesState } from '../../profiles'
import { applyImport, createRepository, type ExportFile, type ImportMode, type Repository } from '../../storage'
import { AppContext, type AppValue } from './context'

export interface AppDeps {
  repository?: Repository
  speaker?: Speaker
  sfx?: Sfx
  rng?: Rng
}

const THEME_COLOR = { light: '#e6ecf7', dark: '#10151f' }

function useTheme(theme: 'system' | 'light' | 'dark') {
  useLayoutEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    const apply = () => {
      const actual = theme === 'system' ? (media?.matches ? 'dark' : 'light') : theme
      document.documentElement.dataset.theme = actual
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[actual])
    }
    apply()
    media?.addEventListener('change', apply)
    return () => media?.removeEventListener('change', apply)
  }, [theme])
}

export function AppProvider({ deps = {}, children }: { deps?: AppDeps; children: ReactNode }) {
  const [repository] = useState(() => deps.repository ?? createRepository(() => window.localStorage))
  const [speaker] = useState(() => deps.speaker ?? createSpeaker(browserSpeakerDeps()))
  const [effects] = useState(() => deps.sfx ?? createSfx(() => new AudioContext()))
  const [rng] = useState<Rng>(() => deps.rng ?? Math.random)

  const [loaded] = useState(() => repository.load())
  const [state, setState] = useState<ProfilesState>(loaded.state)
  const [saveFailed, setSaveFailed] = useState(false)
  const [hasBackup, setHasBackup] = useState(() => repository.loadBackup() !== null)
  const [voices, setVoices] = useState(() => speaker.voices())

  const profile = activeProfile(state)
  const speech = profile?.settings.speech
  const sfxOn = profile?.settings.sfx ?? true
  useTheme(profile?.settings.theme ?? 'system')

  useEffect(() => {
    if (state !== loaded.state) setSaveFailed(!repository.save(state))
  }, [state, loaded, repository])

  useEffect(() => {
    const refresh = () => setVoices(speaker.voices())
    const unsubscribe = speaker.onVoicesChanged(refresh)
    // Część przeglądarek nie wysyła zdarzenia o wczytaniu głosów.
    const timer = setTimeout(refresh, 1000)
    return () => {
      unsubscribe()
      clearTimeout(timer)
    }
  }, [speaker])

  const updateProfile = useCallback(
    (change: (p: Profile) => Profile) =>
      setState((s) => (s.activeProfileId ? updateIn(s, s.activeProfileId, change) : s)),
    [],
  )
  const say = useCallback(
    (text: string) => {
      if (speech?.enabled) speaker.speak(text, speech)
    },
    [speaker, speech],
  )
  const stopSpeech = useCallback(() => speaker.cancel(), [speaker])
  const sfx = useCallback((name: SfxName) => { if (sfxOn) effects.play(name) }, [effects, sfxOn])

  const importFile = useCallback(
    (file: ExportFile, mode: ImportMode) => {
      if (!repository.saveBackup(state)) return false
      setHasBackup(true)
      setState(applyImport(state, file, mode))
      return true
    },
    [repository, state],
  )
  const undoImport = useCallback(() => {
    const backup = repository.loadBackup()
    if (!backup) return
    repository.clearBackup()
    setHasBackup(false)
    setState(backup)
  }, [repository])

  const value = useMemo<AppValue>(
    () => ({
      state, setState, profile, updateProfile, voices, say, stopSpeech, sfx, rng,
      canSpeak: voices.length > 0 && (speech?.enabled ?? false),
      importFile, undoImport, hasBackup,
      warning:
        loaded.status === 'newer'
          ? 'Zapisane postępy pochodzą z nowszej wersji aplikacji. Odśwież stronę. Teraz nic się nie zapisze.'
          : loaded.status === 'unavailable' || saveFailed
            ? 'Przeglądarka nie pozwala zapisać postępów. Po zamknięciu strony znikną.'
            : null,
    }),
    [state, profile, updateProfile, voices, say, stopSpeech, sfx, rng, speech, importFile, undoImport, hasBackup, loaded, saveFailed],
  )

  const onClick = (event: MouseEvent) => {
    const control = (event.target as Element).closest('button, a, select, input')
    if (control && !control.closest('[data-silent]')) sfx('click')
  }

  return (
    <AppContext value={value}>
      <div data-op={profile?.op ?? 'mul'} onClick={onClick}>{children}</div>
    </AppContext>
  )
}
