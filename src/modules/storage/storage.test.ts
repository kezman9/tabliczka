/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from 'vitest'
import { DEFAULT_SCOPE } from '../math-engine'
import { DEFAULT_SETTINGS, EMPTY_STATE, createProfile, updateProfile, type ProfilesState } from '../profiles'
import {
  STORAGE_KEY,
  applyImport,
  buildExport,
  createRepository,
  exportFileName,
  migrate,
  parseImport,
  previewImport,
  type ExportFile,
} from './index'

function memory(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial))
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  }
}
const stats = (stars: number, lastAt: number) => ({ stars, correct: stars, wrong: 0, lastAt })
const result = (id: string, at: number) => ({ id, op: 'mul' as const, scope: DEFAULT_SCOPE, at, correct: 8, total: 10 })

function sample(): ProfilesState {
  const s = createProfile(EMPTY_STATE, { id: 'p1', name: 'Ada', avatarId: 'fox', now: 1 })
  return updateProfile(s, 'p1', (p) => ({
    ...p,
    mastery: { 'mul:7:8': stats(2, 100), 'div:56:7': stats(1, 100) },
    history: [result('t1', 100)],
  }))
}
const exported = (s: ProfilesState): ExportFile => {
  const r = parseImport(buildExport(s.profiles, 5))
  if (!r.ok) throw new Error(r.reason)
  return r.file
}

describe('zapis', () => {
  it('odczytuje to, co zapisał', () => {
    const repo = createRepository(() => memoryStore)
    const memoryStore = memory()
    expect(repo.load()).toEqual({ status: 'ok', state: EMPTY_STATE })
    expect(repo.save(sample())).toBe(true)
    expect(repo.load().state).toEqual(sample())
  })
  it('naprawia uszkodzone pola i zachowuje resztę', () => {
    const raw = JSON.parse(JSON.stringify({ schemaVersion: 1, ...sample(), activeProfileId: 'nie ma' }))
    raw.profiles[0].settings.timer.seconds = -5
    raw.profiles[0].settings.scope.a.to = 999
    raw.profiles[0].mastery['mul:99:99'] = stats(3, 1)
    raw.profiles[0].mastery['mul:2:2'] = { stars: 77 }
    raw.profiles.push(null, { name: 'bez id' })
    const { state } = createRepository(() => memory({ [STORAGE_KEY]: JSON.stringify(raw) })).load()
    expect(state.activeProfileId).toBe('p1')
    expect(state.profiles).toHaveLength(1)
    expect(state.profiles[0]!.settings).toEqual(DEFAULT_SETTINGS)
    expect(state.profiles[0]!.mastery).toEqual(sample().profiles[0]!.mastery)
  })
  it('nie rzuca wyjątku dla śmieci', () => {
    for (const text of ['', '{', 'null', '[]', '5', '{"profiles":{}}'])
      expect(createRepository(() => memory({ [STORAGE_KEY]: text })).load().state).toEqual(EMPTY_STATE)
  })
  it('nie nadpisuje danych z nowszej wersji', () => {
    const store = memory({ [STORAGE_KEY]: '{"schemaVersion":99}' })
    const repo = createRepository(() => store)
    expect(repo.load().status).toBe('newer')
    expect(repo.save(sample())).toBe(false)
    expect(store.map.get(STORAGE_KEY)).toBe('{"schemaVersion":99}')
  })
  it('działa bez dostępu do pamięci', () => {
    const repo = createRepository(() => {
      throw new Error('blokada')
    })
    expect(repo.load().status).toBe('unavailable')
    expect(repo.save(sample())).toBe(false)
    expect(repo.loadBackup()).toBeNull()
  })
  it('przechowuje i usuwa kopię', () => {
    const store = memory()
    const repo = createRepository(() => store)
    repo.saveBackup(sample())
    expect(repo.loadBackup()).toEqual(sample())
    repo.clearBackup()
    expect(repo.loadBackup()).toBeNull()
  })
})

describe('migracje', () => {
  const steps = { 1: (r: object) => ({ ...r, b: 1 }), 2: (r: object) => ({ ...r, c: 2 }) }
  it('wykonuje kolejne kroki', () => {
    expect(migrate({ schemaVersion: 1 }, steps, 3)).toEqual({ schemaVersion: 3, b: 1, c: 2 })
  })
  it('odrzuca nieznane wersje', () => {
    expect(migrate({ schemaVersion: 4 }, steps, 3)).toBeNull()
    expect(migrate({ schemaVersion: 0 }, steps, 3)).toBeNull()
    expect(migrate({}, steps, 3)).toBeNull()
  })
})

describe('import', () => {
  it('przyjmuje własny eksport', () => {
    expect(exported(sample())).toEqual({ exportedAt: 5, profiles: sample().profiles })
  })
  it('odrzuca błędny plik i podaje powód', () => {
    const broken = (change: (raw: any) => void) => {
      const raw = JSON.parse(buildExport(sample().profiles, 5))
      change(raw)
      const r = parseImport(JSON.stringify(raw))
      return r.ok ? 'ok' : r.reason
    }
    const reason = (text: string) => {
      const r = parseImport(text)
      return r.ok ? 'ok' : r.reason
    }
    expect(reason('nie json')).toContain('JSON')
    expect(reason('{"app":"inna"}')).toContain('nie pochodzi')
    expect(broken((r: any) => (r.schemaVersion = 99))).toContain('nowszej')
    expect(broken((r: any) => delete r.schemaVersion)).toContain('Nieznana wersja')
    expect(broken((r: any) => (r.profiles = []))).toContain('żadnego profilu')
    expect(broken((r: any) => (r.profiles[0].mastery['mul:7:8'].stars = 4))).toContain('gwiazdki')
    expect(broken((r: any) => (r.profiles[0].mastery['div:5:0'] = stats(1, 1)))).toContain('gwiazdki')
    expect(broken((r: any) => (r.profiles[0].avatarId = 'smok'))).toContain('awatar')
    expect(broken((r: any) => r.profiles.push(r.profiles[0]))).toContain('powtórzony')
  })
  it('pokazuje podgląd bez zmiany stanu', () => {
    const local = sample()
    const newer = updateProfile(sample(), 'p1', (p) => ({ ...p, mastery: { 'mul:7:8': stats(3, 200) } }))
    expect(previewImport(local, exported(newer))).toEqual([
      { id: 'p1', name: 'Ada', avatarId: 'fox', starsInFile: 3, starsNow: 3, starsAfterMerge: 4 },
    ])
    expect(previewImport(EMPTY_STATE, exported(newer))[0]!.starsNow).toBeNull()
    expect(local).toEqual(sample())
  })
  it('scala: nowszy wynik działania wygrywa, historia się łączy, ustawienia zostają', () => {
    const file = exported(
      updateProfile(sample(), 'p1', (p) => ({
        ...p,
        name: 'Inna',
        settings: { ...p.settings, theme: 'dark' },
        mastery: { 'mul:7:8': stats(3, 200), 'div:56:7': stats(0, 50), 'mul:2:2': stats(1, 1) },
        history: [result('t0', 50), result('t1', 100)],
      })),
    )
    const [p] = applyImport(sample(), file, 'merge').profiles
    expect(p!.mastery).toEqual({ 'mul:7:8': stats(3, 200), 'div:56:7': stats(1, 100), 'mul:2:2': stats(1, 1) })
    expect(p!.history.map((r) => r.id)).toEqual(['t0', 't1'])
    expect(p).toMatchObject({ name: 'Ada', settings: { theme: 'system' } })
  })
  it('scala nowy profil i zastępuje wszystkie', () => {
    const other = createProfile(EMPTY_STATE, { id: 'p2', name: 'Olek', avatarId: 'cat', now: 1 })
    const merged = applyImport(sample(), exported(other), 'merge')
    expect(merged.profiles.map((p) => p.id)).toEqual(['p1', 'p2'])
    expect(merged.activeProfileId).toBe('p1')
    const replaced = applyImport(sample(), exported(other), 'replace')
    expect(replaced.profiles.map((p) => p.id)).toEqual(['p2'])
    expect(replaced.activeProfileId).toBe('p2')
  })
  it('nazywa plik datą', () => {
    expect(exportFileName(new Date(2026, 11, 5))).toBe('tabliczka-2026-12-05.json')
  })
})
