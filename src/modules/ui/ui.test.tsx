// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Speaker } from '../audio'
import { answerOf, DEFAULT_SCOPE, type Fact } from '../math-engine'
import { DEFAULT_SETTINGS, EMPTY_STATE, createProfile, updateProfile, type Profile, type ProfilesState } from '../profiles'
import { STORAGE_KEY, buildExport, createRepository } from '../storage'
import { App } from './index'

function memory(state?: ProfilesState) {
  const map = new Map<string, string>()
  if (state) map.set(STORAGE_KEY, JSON.stringify({ schemaVersion: 1, ...state }))
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  }
}
const profileState = (change: (p: Profile) => Profile = (p) => p) =>
  updateProfile(createProfile(EMPTY_STATE, { id: 'p1', name: 'Ada', avatarId: 'fox', now: 1 }), 'p1', change)

function start(state: ProfilesState | undefined, hash = '') {
  window.location.hash = hash
  const store = memory(state)
  const speaker: Speaker = {
    voices: () => [{ uri: 'Ewa', name: 'Ewa' }],
    onVoicesChanged: () => () => {},
    speak: vi.fn(() => true),
    cancel: vi.fn(),
  }
  const repository = createRepository(() => store)
  const view = render(<App deps={{ repository, speaker, sfx: { play: vi.fn() } }} />)
  return { ...view, speaker, saved: () => createRepository(() => store).load().state }
}
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))

function currentFact(): Fact {
  const [, a, sign, b] = /^(\d+)([×÷])(\d+)/.exec(document.querySelector('.fact')!.textContent!)!
  return { op: sign === '×' ? 'mul' : 'div', a: Number(a), b: Number(b) }
}
function reply(good: boolean) {
  const right = String(answerOf(currentFact()))
  const choices = within(screen.getByRole('group', { name: 'Odpowiedzi' })).getAllByRole('button')
  fireEvent.click(choices.find((c) => (c.textContent === right) === good)!)
}
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

beforeEach(() => {
  vi.useFakeTimers()
  window.scrollTo = vi.fn() as never
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('profile', () => {
  it('pierwsze uruchomienie tworzy profil', () => {
    const { saved } = start(undefined)
    click('Zaczynamy')
    expect(screen.getByText(/Wpisz imię/)).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Imię'), { target: { value: 'Olek' } })
    click('Sowa')
    click('Zaczynamy')
    expect(screen.getByRole('button', { name: /Szybki start/ })).toBeTruthy()
    expect(saved().profiles[0]).toMatchObject({ name: 'Olek', avatarId: 'owl' })
  })
  it('usuwa profil dopiero po potwierdzeniu', () => {
    const { saved } = start(profileState(), '/profile')
    click('Usuń profil Ada')
    click('Zostaw')
    expect(saved().profiles).toHaveLength(1)
    click('Usuń profil Ada')
    click('Usuń')
    expect(saved().profiles).toHaveLength(0)
    expect(screen.getByText('Cześć! Kto się uczy?')).toBeTruthy()
  })
})

describe('powrót do Polany', () => {
  const link = () => screen.queryByRole('link', { name: 'Wróć do Polany' })
  it.each([undefined, profileState()])('jest na ekranie startowym', (state) => {
    start(state)
    expect(link()?.getAttribute('href')).toBe('https://kezman9.github.io/')
  })
  it('nie ma go w trakcie nauki', () => {
    start(profileState(), '/nauka/start')
    expect(link()).toBeNull()
  })
})

describe('nauka', () => {
  it('po błędzie pokazuje poprawną odpowiedź, wyjaśnienie i czeka na „Dalej”', () => {
    const { saved, speaker } = start(profileState(), '/nauka/start')
    expect(speaker.speak).toHaveBeenCalled()
    const fact = currentFact()
    reply(false)
    expect(document.querySelector('.choice[data-state="good"]')!.textContent).toBe(String(answerOf(fact)))
    expect(document.querySelector('.choice[data-state="bad"]')).toBeTruthy()
    expect(screen.getByText(/Jeszcze nie/)).toBeTruthy()
    wait(5000)
    expect(screen.getByText('Nauka 1 z 11')).toBeTruthy()
    click('Dalej')
    expect(screen.getByText('Nauka 2 z 11')).toBeTruthy()
    expect(Object.values(saved().profiles[0]!.mastery)[0]).toMatchObject({ stars: 0, wrong: 1 })
  })
  it('odsłonięty obrazek nie daje gwiazdki, a bez niego jest gwiazdka', () => {
    const { saved } = start(profileState(), '/nauka/start')
    click(/Pokaż obrazek/)
    expect(document.querySelector('.visual')).toBeTruthy()
    reply(true)
    wait(1000)
    reply(true)
    expect(Object.values(saved().profiles[0]!.mastery).map((s) => s.stars).sort()).toEqual([0, 1])
  })
})

describe('test', () => {
  it('przechodzi 10 pytań, podsumowuje i powtarza tylko błędne', () => {
    const { saved } = start(profileState((p) => ({ ...p, op: 'div' })), '/test/start')
    expect(screen.queryByText(/Pokaż obrazek/)).toBeNull()
    for (let i = 0; i < 10; i++) {
      reply(i !== 4)
      if (i === 4) click('Dalej')
      else wait(1000)
    }
    expect(screen.getByText('Koniec testu')).toBeTruthy()
    expect(screen.getByText('90%')).toBeTruthy()
    expect(screen.getAllByText('dobrze')).toHaveLength(9)
    expect(saved().profiles[0]!.history).toMatchObject([{ op: 'div', correct: 9, total: 10 }])
    click('Powtórz tylko błędne')
    expect(screen.getByText('Test 1 z 1')).toBeTruthy()
    reply(true)
    wait(1000)
    expect(saved().profiles[0]!.history).toHaveLength(1)
    expect(screen.queryByRole('button', { name: 'Powtórz tylko błędne' })).toBeNull()
  })
  it('koniec czasu to błąd', () => {
    start(
      profileState((p) => ({ ...p, settings: { ...DEFAULT_SETTINGS, timer: { enabled: true, seconds: 5 } } })),
      '/test/start',
    )
    expect(screen.getByRole('timer')).toBeTruthy()
    wait(5200)
    expect(screen.getByText(/Czas minął/)).toBeTruthy()
  })
  it('bez timera nie ma paska czasu', () => {
    start(profileState(), '/test/start')
    expect(screen.queryByRole('timer')).toBeNull()
  })
})

describe('tablice i zakres', () => {
  it('tabela otwiera podgląd z przemiennością', () => {
    start(profileState(), '/tablice')
    click('Tabela')
    click('7×8, nowe')
    expect(screen.getByRole('heading', { name: '7×8 = 56' })).toBeTruthy()
    click('To samo co 8×7')
    expect(screen.getByRole('heading', { name: '8×7 = 56' })).toBeTruthy()
  })
  it('pusty wybór tabliczek blokuje start', () => {
    start(profileState((p) => ({ ...p, settings: { ...p.settings, scope: { ...DEFAULT_SCOPE, mode: 'tables' } } })), '/nauka')
    const begin = screen.getByRole<HTMLButtonElement>('button', { name: 'Zaczynamy' })
    expect(begin.disabled).toBe(true)
    click('×7')
    expect(begin.disabled).toBe(false)
  })
})

describe('import', () => {
  const load = async (text: string) => {
    const file = new File([text], 'postepy.json')
    file.text = () => Promise.resolve(text)
    await act(async () => fireEvent.change(screen.getByLabelText('Plik z postępami'), { target: { files: [file] } }))
  }
  it('pokazuje podgląd, zmienia dane dopiero po wyborze i pozwala cofnąć', async () => {
    const { saved } = start(profileState(), '/ustawienia')
    const other = createProfile(EMPTY_STATE, { id: 'p2', name: 'Zosia', avatarId: 'owl', now: 1 })
    await load(buildExport(other.profiles, 5))
    expect(screen.getByText('Zosia')).toBeTruthy()
    expect(saved().profiles).toHaveLength(1)
    click('Scal z obecnymi')
    expect(saved().profiles.map((p) => p.name)).toEqual(['Ada', 'Zosia'])
    click('Cofnij ostatni import')
    expect(saved().profiles.map((p) => p.name)).toEqual(['Ada'])
  })
  it('odrzuca zły plik z wyjaśnieniem', async () => {
    start(profileState(), '/ustawienia')
    await load('{"app":"inna"}')
    expect(screen.getByText(/nie pochodzi z aplikacji/)).toBeTruthy()
  })
})
