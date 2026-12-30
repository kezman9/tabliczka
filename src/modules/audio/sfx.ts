export type SfxName = 'click' | 'success' | 'error'

interface Tone {
  freq: number
  start: number
  length: number
  type: OscillatorType
  gain: number
}

const SOUNDS: Record<SfxName, Tone[]> = {
  click: [{ freq: 520, start: 0, length: 0.05, type: 'triangle', gain: 0.12 }],
  success: [
    { freq: 660, start: 0, length: 0.12, type: 'triangle', gain: 0.18 },
    { freq: 990, start: 0.1, length: 0.2, type: 'triangle', gain: 0.18 },
  ],
  error: [
    { freq: 300, start: 0, length: 0.14, type: 'sine', gain: 0.16 },
    { freq: 240, start: 0.12, length: 0.2, type: 'sine', gain: 0.16 },
  ],
}

export interface Sfx {
  play(name: SfxName): void
}

/** Kontekst powstaje przy pierwszym dźwięku, bo przeglądarki wymagają wcześniejszego dotknięcia. */
export function createSfx(createContext: () => AudioContext): Sfx {
  let ctx: AudioContext | null = null
  return {
    play(name) {
      try {
        ctx ??= createContext()
        if (ctx.state === 'suspended') void ctx.resume()
        for (const tone of SOUNDS[name]) {
          const from = ctx.currentTime + tone.start
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = tone.type
          osc.frequency.value = tone.freq
          gain.gain.setValueAtTime(tone.gain, from)
          gain.gain.exponentialRampToValueAtTime(0.0001, from + tone.length)
          osc.connect(gain).connect(ctx.destination)
          osc.start(from)
          osc.stop(from + tone.length)
        }
      } catch {
        // Brak Web Audio nie może przerwać ćwiczenia.
      }
    },
  }
}
