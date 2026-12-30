export interface VoiceInfo {
  uri: string
  name: string
}

export interface SpeakOptions {
  voiceURI: string | null
  rate: number
}

export interface Speaker {
  /** Tylko polskie głosy. Pusta lista: lektor jest niedostępny. */
  voices(): VoiceInfo[]
  onVoicesChanged(listener: () => void): () => void
  /** Anuluje poprzednią wypowiedź. False, gdy nie ma polskiego głosu. */
  speak(text: string, options: SpeakOptions): boolean
  cancel(): void
}

type Synth = Pick<
  SpeechSynthesis,
  'getVoices' | 'speak' | 'cancel' | 'addEventListener' | 'removeEventListener'
>

export interface SpeakerDeps {
  synth: Synth
  createUtterance: (text: string) => SpeechSynthesisUtterance
}

const isPolish = (voice: SpeechSynthesisVoice) => /^pl([-_]|$)/i.test(voice.lang)

/** `deps` równe null oznacza przeglądarkę bez Web Speech API. */
export function createSpeaker(deps: SpeakerDeps | null): Speaker {
  if (!deps)
    return { voices: () => [], onVoicesChanged: () => () => {}, speak: () => false, cancel: () => {} }

  const { synth, createUtterance } = deps
  // Bez tej referencji Chrome potrafi usunąć wypowiedź z pamięci i urwać dźwięk.
  let current: SpeechSynthesisUtterance | null = null
  const polish = () => synth.getVoices().filter(isPolish)

  return {
    voices: () => polish().map((v) => ({ uri: v.voiceURI, name: v.name })),
    onVoicesChanged(listener) {
      synth.addEventListener('voiceschanged', listener)
      return () => synth.removeEventListener('voiceschanged', listener)
    },
    speak(text, { voiceURI, rate }) {
      synth.cancel()
      const voices = polish()
      const voice = voices.find((v) => v.voiceURI === voiceURI) ?? voices.find((v) => v.default) ?? voices[0]
      if (!voice) return false
      current = createUtterance(text)
      current.voice = voice
      current.lang = 'pl-PL'
      current.rate = rate
      synth.speak(current)
      return true
    },
    cancel() {
      current = null
      synth.cancel()
    },
  }
}

export function browserSpeakerDeps(): SpeakerDeps | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  return {
    synth: window.speechSynthesis,
    createUtterance: (text) => new SpeechSynthesisUtterance(text),
  }
}
