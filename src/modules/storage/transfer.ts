import { totalStars, type FactStats, type Mastery } from '../mastery'
import { HISTORY_LIMIT, type Profile, type ProfilesState } from '../profiles'
import { Problems, isObj, parseProfiles } from './parse'
import { SCHEMA_VERSION, migrate } from './repository'

export const APP_ID = 'tabliczka'
export const MAX_FILE_BYTES = 5_000_000

export interface ExportFile {
  exportedAt: number
  profiles: Profile[]
}

export function buildExport(profiles: Profile[], now: number): string {
  return JSON.stringify({ app: APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt: now, profiles }, null, 2)
}

export function exportFileName(now: Date): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `tabliczka-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.json`
}

export type ImportResult = { ok: true; file: ExportFile } | { ok: false; reason: string }

/** Ścisła walidacja: plik z choć jednym błędnym polem jest odrzucany w całości. */
export function parseImport(text: string): ImportResult {
  const fail = (reason: string): ImportResult => ({ ok: false, reason })
  if (text.length > MAX_FILE_BYTES) return fail('Plik jest za duży.')
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return fail('To nie jest plik JSON albo jest uszkodzony.')
  }
  if (!isObj(raw) || raw.app !== APP_ID) return fail('Ten plik nie pochodzi z aplikacji Tabliczka.')
  if (typeof raw.schemaVersion === 'number' && raw.schemaVersion > SCHEMA_VERSION)
    return fail('Plik pochodzi z nowszej wersji aplikacji. Odśwież aplikację i spróbuj ponownie.')
  const data = migrate(raw)
  if (!data) return fail('Nieznana wersja pliku.')
  if (!Number.isSafeInteger(data.exportedAt) || (data.exportedAt as number) < 0)
    return fail('W pliku brakuje daty eksportu.')
  const problems = new Problems()
  const profiles = parseProfiles(data.profiles, problems)
  if (problems.list.length > 0)
    return fail(`Plik ma błędne dane: ${[...new Set(problems.list)].join(', ')}.`)
  if (profiles.length === 0) return fail('W pliku nie ma żadnego profilu.')
  return { ok: true, file: { exportedAt: data.exportedAt as number, profiles } }
}

export interface ImportPreviewItem {
  id: string
  name: string
  avatarId: Profile['avatarId']
  starsInFile: number
  /** Null: takiego profilu nie ma jeszcze na urządzeniu. */
  starsNow: number | null
  starsAfterMerge: number
}

export function previewImport(state: ProfilesState, file: ExportFile): ImportPreviewItem[] {
  return file.profiles.map((incoming) => {
    const local = state.profiles.find((p) => p.id === incoming.id)
    return {
      id: incoming.id,
      name: incoming.name,
      avatarId: incoming.avatarId,
      starsInFile: totalStars(incoming.mastery),
      starsNow: local ? totalStars(local.mastery) : null,
      starsAfterMerge: totalStars(local ? mergeMastery(local.mastery, incoming.mastery) : incoming.mastery),
    }
  })
}

function mergeMastery(local: Mastery, incoming: Mastery): Mastery {
  const merged: Record<string, FactStats> = { ...local }
  for (const [key, stats] of Object.entries(incoming)) {
    const current = merged[key]
    if (!current || stats.lastAt > current.lastAt) merged[key] = stats
  }
  return merged
}

function mergeProfile(local: Profile, incoming: Profile): Profile {
  const byId = new Map([...incoming.history, ...local.history].map((r) => [r.id, r]))
  return {
    ...local,
    mastery: mergeMastery(local.mastery, incoming.mastery),
    history: [...byId.values()].sort((x, y) => x.at - y.at).slice(-HISTORY_LIMIT),
  }
}

export type ImportMode = 'merge' | 'replace'

export function applyImport(state: ProfilesState, file: ExportFile, mode: ImportMode): ProfilesState {
  let profiles = file.profiles
  if (mode === 'merge') {
    const incoming = new Map(file.profiles.map((p) => [p.id, p]))
    const known = new Set(state.profiles.map((p) => p.id))
    profiles = [
      ...state.profiles.map((p) => (incoming.has(p.id) ? mergeProfile(p, incoming.get(p.id)!) : p)),
      ...file.profiles.filter((p) => !known.has(p.id)),
    ]
  }
  const active = profiles.find((p) => p.id === state.activeProfileId) ?? profiles[0]
  return { activeProfileId: active?.id ?? null, profiles }
}
