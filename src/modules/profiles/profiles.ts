import { DEFAULT_SCOPE, type Op, type Scope } from '../math-engine'
import type { Mastery } from '../mastery'
import type { SessionKind, TestResult } from '../session'
import type { AvatarId } from './catalog'

export const NAME_MAX = 20
export const HISTORY_LIMIT = 50
export const TEST_LENGTHS = [5, 10, 20] as const
export const TIMER_SECONDS = { min: 5, max: 60, step: 5 } as const
export const SPEECH_RATE = { min: 0.6, max: 1.4, step: 0.1 } as const
export const THEMES = ['system', 'light', 'dark'] as const
export const VISUALS = ['cubes', 'array', 'groups', 'line'] as const

export type Theme = (typeof THEMES)[number]
export type VisualKind = (typeof VISUALS)[number]

export interface Settings {
  theme: Theme
  speech: { enabled: boolean; voiceURI: string | null; rate: number }
  sfx: boolean
  timer: { enabled: boolean; seconds: number }
  testLength: number
  scope: Scope
  visual: VisualKind
}

export interface Profile {
  id: string
  name: string
  avatarId: AvatarId
  createdAt: number
  mastery: Mastery
  settings: Settings
  /** Od najstarszego testu. */
  history: TestResult[]
  /** Ostatnio używane działanie i tryb, dla „Szybkiego startu”. */
  op: Op
  lastKind: SessionKind
}

export interface ProfilesState {
  activeProfileId: string | null
  profiles: Profile[]
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  speech: { enabled: true, voiceURI: null, rate: 0.9 },
  sfx: true,
  timer: { enabled: false, seconds: 15 },
  testLength: 10,
  scope: DEFAULT_SCOPE,
  visual: 'cubes',
}

export const EMPTY_STATE: ProfilesState = { activeProfileId: null, profiles: [] }

export const cleanName = (name: string): string => name.trim().replace(/\s+/g, ' ')

export function isValidName(name: string): boolean {
  const length = [...cleanName(name)].length
  return length >= 1 && length <= NAME_MAX
}

export const activeProfile = (state: ProfilesState): Profile | null =>
  state.profiles.find((p) => p.id === state.activeProfileId) ?? null

export function createProfile(
  state: ProfilesState,
  data: { id: string; name: string; avatarId: AvatarId; now: number },
): ProfilesState {
  if (!isValidName(data.name) || state.profiles.some((p) => p.id === data.id)) return state
  const profile: Profile = {
    id: data.id,
    name: cleanName(data.name),
    avatarId: data.avatarId,
    createdAt: data.now,
    mastery: {},
    settings: DEFAULT_SETTINGS,
    history: [],
    op: 'mul',
    lastKind: 'learn',
  }
  return { activeProfileId: profile.id, profiles: [...state.profiles, profile] }
}

export const updateProfile = (
  state: ProfilesState,
  id: string,
  change: (profile: Profile) => Profile,
): ProfilesState => ({
  ...state,
  profiles: state.profiles.map((p) => (p.id === id ? { ...change(p), id } : p)),
})

export const renameProfile = (state: ProfilesState, id: string, name: string): ProfilesState =>
  isValidName(name) ? updateProfile(state, id, (p) => ({ ...p, name: cleanName(name) })) : state

export const changeAvatar = (state: ProfilesState, id: string, avatarId: AvatarId): ProfilesState =>
  updateProfile(state, id, (p) => ({ ...p, avatarId }))

export const setActiveProfile = (state: ProfilesState, id: string): ProfilesState =>
  state.profiles.some((p) => p.id === id) ? { ...state, activeProfileId: id } : state

/** Usuwa profil. Po usunięciu aktywnego aktywny jest następny, a gdy go nie ma, poprzedni. */
export function deleteProfile(state: ProfilesState, id: string): ProfilesState {
  const index = state.profiles.findIndex((p) => p.id === id)
  if (index < 0) return state
  const profiles = state.profiles.filter((p) => p.id !== id)
  const neighbour = profiles[index] ?? profiles[index - 1]
  return {
    profiles,
    activeProfileId: state.activeProfileId === id ? (neighbour?.id ?? null) : state.activeProfileId,
  }
}

export const addToHistory = (history: TestResult[], result: TestResult): TestResult[] =>
  [...history.filter((r) => r.id !== result.id), result].slice(-HISTORY_LIMIT)
