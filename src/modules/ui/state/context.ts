import { createContext, use, type Dispatch, type SetStateAction } from 'react'
import type { SfxName, VoiceInfo } from '../../audio'
import type { Rng } from '../../math-engine'
import type { Profile, ProfilesState } from '../../profiles'
import type { ExportFile, ImportMode } from '../../storage'

export interface AppValue {
  state: ProfilesState
  setState: Dispatch<SetStateAction<ProfilesState>>
  profile: Profile | null
  /** Zmienia aktywny profil. */
  updateProfile: (change: (p: Profile) => Profile) => void
  voices: VoiceInfo[]
  canSpeak: boolean
  say: (text: string) => void
  stopSpeech: () => void
  sfx: (name: SfxName) => void
  rng: Rng
  /** False, gdy nie udało się zrobić kopii. Wtedy import się nie odbywa. */
  importFile: (file: ExportFile, mode: ImportMode) => boolean
  undoImport: () => void
  hasBackup: boolean
  warning: string | null
}

export const AppContext = createContext<AppValue | null>(null)

export function useApp(): AppValue {
  const value = use(AppContext)
  if (!value) throw new Error('useApp poza AppProvider')
  return value
}

/** Dla ekranów pokazywanych tylko przy istniejącym profilu. */
export function useProfile(): Profile {
  const { profile } = useApp()
  if (!profile) throw new Error('Brak aktywnego profilu')
  return profile
}

export function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}
