import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { DEFAULT_SCOPE } from '../math-engine'
import { Avatar } from './avatars'
import {
  AVATARS,
  EMPTY_STATE,
  HISTORY_LIMIT,
  activeProfile,
  addToHistory,
  changeAvatar,
  createProfile,
  deleteProfile,
  isValidName,
  renameProfile,
  setActiveProfile,
  updateProfile,
  type ProfilesState,
} from './index'

const make = (...ids: string[]) =>
  ids.reduce<ProfilesState>(
    (s, id) => createProfile(s, { id, name: `Profil ${id}`, avatarId: 'cat', now: 1 }),
    EMPTY_STATE,
  )

describe('profile', () => {
  it('nowy profil staje się aktywny i ma własny postęp', () => {
    const s = updateProfile(make('a', 'b'), 'a', (p) => ({ ...p, op: 'div' }))
    expect(activeProfile(s)?.id).toBe('b')
    expect(s.profiles.map((p) => p.op)).toEqual(['div', 'mul'])
  })
  it('sprawdza imię', () => {
    expect(isValidName('  ')).toBe(false)
    expect(isValidName('a'.repeat(21))).toBe(false)
    expect(createProfile(EMPTY_STATE, { id: 'a', name: ' ', avatarId: 'cat', now: 1 })).toBe(EMPTY_STATE)
    expect(renameProfile(make('a'), 'a', '  Jan   Maria ').profiles[0]!.name).toBe('Jan Maria')
    expect(changeAvatar(make('a'), 'a', 'owl').profiles[0]!.avatarId).toBe('owl')
  })
  it('usuwa nieaktywny profil bez zmiany aktywnego', () => {
    const s = deleteProfile(make('a', 'b', 'c'), 'a')
    expect(s.profiles.map((p) => p.id)).toEqual(['b', 'c'])
    expect(s.activeProfileId).toBe('c')
  })
  it('po usunięciu aktywnego wybiera sąsiada', () => {
    expect(deleteProfile(setActiveProfile(make('a', 'b', 'c'), 'b'), 'b').activeProfileId).toBe('c')
    expect(deleteProfile(make('a', 'b'), 'b').activeProfileId).toBe('a')
  })
  it('ostatni profil też można usunąć', () => {
    expect(deleteProfile(make('a'), 'a')).toEqual(EMPTY_STATE)
  })
  it('ogranicza historię i nie dubluje testów', () => {
    const r = (i: number) => ({ id: `t${i}`, op: 'mul' as const, scope: DEFAULT_SCOPE, at: i, correct: 1, total: 1 })
    let history = [r(0)]
    for (let i = 0; i < 60; i++) history = addToHistory(history, r(i))
    expect(history).toHaveLength(HISTORY_LIMIT)
    expect(history.at(-1)!.id).toBe('t59')
  })
})

describe('awatary', () => {
  it('jest co najmniej 30 różnych rysunków i nazw', () => {
    const art = AVATARS.map((a) => renderToStaticMarkup(<Avatar id={a.id} decorative />))
    expect(new Set(art).size).toBe(AVATARS.length)
    expect(new Set(AVATARS.map((a) => a.name)).size).toBe(AVATARS.length)
    expect(AVATARS.length).toBeGreaterThanOrEqual(30)
  })
  it('ma nazwę dla czytnika ekranu', () => {
    expect(renderToStaticMarkup(<Avatar id="owl" />)).toContain('aria-label="Sowa"')
  })
})
