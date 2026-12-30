import { describe, expect, it, vi } from 'vitest'
import { createSfx, createSpeaker, factToSpeech, factWithAnswerToSpeech, numberToWords } from './index'

describe('liczebniki', () => {
  it.each([
    [0, 'zero'], [8, 'osiem'], [14, 'czternaście'], [20, 'dwadzieścia'], [24, 'dwadzieścia cztery'],
    [100, 'sto'], [107, 'sto siedem'], [119, 'sto dziewiętnaście'], [240, 'dwieście czterdzieści'],
    [361, 'trzysta sześćdziesiąt jeden'], [400, 'czterysta'],
  ])('%i to „%s”', (n, text) => expect(numberToWords(n)).toBe(text))

  it('czyta działania', () => {
    expect(factToSpeech({ op: 'mul', a: 7, b: 8 })).toBe('siedem razy osiem')
    expect(factToSpeech({ op: 'div', a: 24, b: 6 })).toBe('dwadzieścia cztery podzielić przez sześć')
    expect(factWithAnswerToSpeech({ op: 'mul', a: 7, b: 8 }, 56)).toBe(
      'siedem razy osiem równa się pięćdziesiąt sześć',
    )
  })
})

const voice = (lang: string, voiceURI: string) => ({ lang, voiceURI, name: voiceURI, default: false })
function fakeSynth(voices: ReturnType<typeof voice>[]) {
  const synth = {
    getVoices: () => voices,
    speak: vi.fn(),
    cancel: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }
  return {
    synth,
    speaker: createSpeaker({
      synth: synth as never,
      createUtterance: (text) => ({ text }) as SpeechSynthesisUtterance,
    }),
  }
}

describe('lektor', () => {
  const options = { voiceURI: 'Zosia', rate: 0.9 }
  it('wybiera wskazany polski głos i anuluje poprzednią wypowiedź', () => {
    const { synth, speaker } = fakeSynth([voice('en-US', 'Sam'), voice('pl-PL', 'Ewa'), voice('pl_PL', 'Zosia')])
    expect(speaker.voices().map((v) => v.uri)).toEqual(['Ewa', 'Zosia'])
    expect(speaker.speak('raz', options)).toBe(true)
    expect(synth.cancel).toHaveBeenCalledBefore(synth.speak)
    expect(synth.speak.mock.calls[0]![0]).toMatchObject({ text: 'raz', rate: 0.9, voice: { voiceURI: 'Zosia' } })
  })
  it('zastępuje brakujący głos innym polskim', () => {
    const { synth, speaker } = fakeSynth([voice('pl-PL', 'Ewa')])
    speaker.speak('raz', options)
    expect(synth.speak.mock.calls[0]![0].voice.voiceURI).toBe('Ewa')
  })
  it('nie czyta obcym głosem', () => {
    const { synth, speaker } = fakeSynth([voice('en-US', 'Sam')])
    expect(speaker.speak('raz', options)).toBe(false)
    expect(synth.speak).not.toHaveBeenCalled()
  })
  it('działa bez Web Speech API', () => {
    const speaker = createSpeaker(null)
    expect(speaker.voices()).toEqual([])
    expect(speaker.speak('raz', options)).toBe(false)
    expect(() => speaker.cancel()).not.toThrow()
  })
})

describe('efekty', () => {
  it('tworzy kontekst dopiero przy pierwszym dźwięku i tylko raz', () => {
    const start = vi.fn()
    const node = { connect: () => node, start, stop: vi.fn(), type: '', frequency: { value: 0 }, gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() } }
    const create = vi.fn(() => ({ state: 'running', currentTime: 0, createOscillator: () => node, createGain: () => node, destination: {} }))
    const sfx = createSfx(create as never)
    expect(create).not.toHaveBeenCalled()
    sfx.play('click')
    sfx.play('success')
    expect(create).toHaveBeenCalledTimes(1)
    expect(start).toHaveBeenCalledTimes(3)
  })
  it('brak Web Audio nie rzuca wyjątku', () => {
    const sfx = createSfx(() => {
      throw new Error('brak')
    })
    expect(() => sfx.play('error')).not.toThrow()
  })
})
