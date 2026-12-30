import { EMPTY_STATE, type ProfilesState } from '../profiles'
import { Problems, isObj, parseProfiles } from './parse'

export const SCHEMA_VERSION = 1
export const STORAGE_KEY = 'tabliczka'
export const BACKUP_KEY = 'tabliczka:kopia'

type Migration = (raw: Record<string, unknown>) => Record<string, unknown>

/** migrations[n] zamienia zapis w wersji n na n + 1. */
export const MIGRATIONS: Record<number, Migration> = {}

/** Null: brak rozpoznanej wersji, wersja nowsza niż aplikacja albo brak migracji. */
export function migrate(
  raw: Record<string, unknown>,
  migrations = MIGRATIONS,
  target = SCHEMA_VERSION,
): Record<string, unknown> | null {
  let version = raw.schemaVersion
  if (!Number.isInteger(version) || (version as number) > target) return null
  let data = raw
  while ((version as number) < target) {
    const step = migrations[version as number]
    if (!step) return null
    version = (version as number) + 1
    data = { ...step(data), schemaVersion: version }
  }
  return data
}

export type LoadResult =
  | { status: 'ok'; state: ProfilesState }
  /** Zapisu nie da się odczytać. Zostaje nietknięty, a `save` nic nie robi. */
  | { status: 'newer' | 'unavailable'; state: ProfilesState }

export interface Repository {
  load(): LoadResult
  /** False, gdy zapis się nie udał. */
  save(state: ProfilesState): boolean
  saveBackup(state: ProfilesState): boolean
  loadBackup(): ProfilesState | null
  clearBackup(): void
}

type KeyValue = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function parseState(text: string): LoadResult {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { status: 'ok', state: EMPTY_STATE }
  }
  if (!isObj(raw)) return { status: 'ok', state: EMPTY_STATE }
  if (typeof raw.schemaVersion === 'number' && raw.schemaVersion > SCHEMA_VERSION)
    return { status: 'newer', state: EMPTY_STATE }
  const data = migrate(raw) ?? raw
  const profiles = parseProfiles(data.profiles, new Problems())
  const active = profiles.find((p) => p.id === data.activeProfileId) ?? profiles[0]
  return { status: 'ok', state: { activeProfileId: active?.id ?? null, profiles } }
}

/** `getStorage` jest funkcją, bo samo sięgnięcie po localStorage może rzucić wyjątek. */
export function createRepository(getStorage: () => KeyValue): Repository {
  let locked = false

  const write = (key: string, state: ProfilesState) => {
    try {
      getStorage().setItem(key, JSON.stringify({ schemaVersion: SCHEMA_VERSION, ...state }))
      return true
    } catch {
      return false
    }
  }

  return {
    load() {
      let result: LoadResult
      try {
        const text = getStorage().getItem(STORAGE_KEY)
        result = text === null ? { status: 'ok', state: EMPTY_STATE } : parseState(text)
      } catch {
        result = { status: 'unavailable', state: EMPTY_STATE }
      }
      locked = result.status === 'newer'
      return result
    },
    save: (state) => !locked && write(STORAGE_KEY, state),
    saveBackup: (state) => !locked && write(BACKUP_KEY, state),
    loadBackup() {
      try {
        const text = getStorage().getItem(BACKUP_KEY)
        if (text === null) return null
        const result = parseState(text)
        return result.status === 'ok' ? result.state : null
      } catch {
        return null
      }
    },
    clearBackup() {
      try {
        getStorage().removeItem(BACKUP_KEY)
      } catch {
        // Brak dostępu do pamięci: nie ma czego usuwać.
      }
    },
  }
}
