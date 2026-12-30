import { factKey, isValidFact, parseFactKey, validateScope, type Range, type Scope } from '../math-engine'
import { MAX_STARS, type FactStats } from '../mastery'
import type { TestResult } from '../session'
import {
  DEFAULT_SETTINGS,
  HISTORY_LIMIT,
  SPEECH_RATE,
  TEST_LENGTHS,
  THEMES,
  TIMER_SECONDS,
  VISUALS,
  cleanName,
  isAvatarId,
  isValidName,
  type Profile,
  type Settings,
} from '../profiles'

type Obj = Record<string, unknown>

/**
 * Jeden parser ma dwa zastosowania: odczyt zapisu ignoruje `problems` i bierze wartości
 * domyślne, a import odrzuca plik, jeśli `problems` nie jest puste.
 */
export class Problems {
  readonly list: string[] = []
  or<T>(ok: boolean, value: T, fallback: T, label: string): T {
    if (!ok) this.list.push(label)
    return ok ? value : fallback
  }
}

export const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const isCount = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0
const within = (v: unknown, { min, max }: { min: number; max: number }): v is number =>
  typeof v === 'number' && v >= min && v <= max

function parseRange(raw: unknown): Range | null {
  return isObj(raw) && isCount(raw.from) && isCount(raw.to) ? { from: raw.from, to: raw.to } : null
}

function parseScope(raw: unknown): Scope | null {
  if (!isObj(raw)) return null
  const a = parseRange(raw.a)
  const b = parseRange(raw.b)
  if (!a || !b || (raw.mode !== 'range' && raw.mode !== 'tables')) return null
  if (!Array.isArray(raw.tables) || !raw.tables.every((t) => isCount(t) && isValidFact({ op: 'mul', a: t, b: 0 })))
    return null
  const scope: Scope = { mode: raw.mode, a, b, tables: raw.tables as number[] }
  // Pusty wybór tabliczek jest dozwolonym stanem ustawień. Błędny zakres nie.
  return validateScope('mul', scope) === 'bad-range' ? null : scope
}

function parseSettings(raw: unknown, p: Problems): Settings {
  const d = DEFAULT_SETTINGS
  const s = p.or(isObj(raw), raw as Obj, {}, 'ustawienia')
  const speech = p.or(isObj(s.speech), s.speech as Obj, {}, 'lektor')
  const timer = p.or(isObj(s.timer), s.timer as Obj, {}, 'timer')
  const scope = parseScope(s.scope)
  const bool = (v: unknown, fallback: boolean, label: string) =>
    p.or(typeof v === 'boolean', v as boolean, fallback, label)
  return {
    theme: p.or((THEMES as readonly unknown[]).includes(s.theme), s.theme as Settings['theme'], d.theme, 'motyw'),
    speech: {
      enabled: bool(speech.enabled, d.speech.enabled, 'lektor'),
      voiceURI: p.or(
        speech.voiceURI === null || typeof speech.voiceURI === 'string',
        speech.voiceURI as string | null,
        null,
        'głos lektora',
      ),
      rate: p.or(within(speech.rate, SPEECH_RATE), speech.rate as number, d.speech.rate, 'tempo lektora'),
    },
    sfx: bool(s.sfx, d.sfx, 'efekty dźwiękowe'),
    timer: {
      enabled: bool(timer.enabled, d.timer.enabled, 'timer'),
      seconds: p.or(
        isCount(timer.seconds) && within(timer.seconds, TIMER_SECONDS),
        timer.seconds as number,
        d.timer.seconds,
        'czas na pytanie',
      ),
    },
    testLength: p.or(
      (TEST_LENGTHS as readonly unknown[]).includes(s.testLength),
      s.testLength as number,
      d.testLength,
      'długość testu',
    ),
    scope: p.or(scope !== null, scope!, d.scope, 'zakres liczb'),
    visual: p.or((VISUALS as readonly unknown[]).includes(s.visual), s.visual as Settings['visual'], d.visual, 'obrazki'),
  }
}

function parseMastery(raw: unknown, p: Problems): Record<string, FactStats> {
  const out: Record<string, FactStats> = {}
  if (!p.or(isObj(raw), true, false, 'gwiazdki')) return out
  for (const [key, v] of Object.entries(raw as Obj)) {
    const fact = parseFactKey(key)
    const ok =
      fact !== null && isObj(v) && isCount(v.stars) && v.stars <= MAX_STARS &&
      isCount(v.correct) && isCount(v.wrong) && isCount(v.lastAt)
    if (!p.or(ok, true, false, 'gwiazdki')) continue
    const s = v as unknown as FactStats
    out[factKey(fact!)] = { stars: s.stars, correct: s.correct, wrong: s.wrong, lastAt: s.lastAt }
  }
  return out
}

function parseHistory(raw: unknown, p: Problems): TestResult[] {
  if (!p.or(Array.isArray(raw), true, false, 'historia testów')) return []
  const out: TestResult[] = []
  for (const v of raw as unknown[]) {
    const scope = isObj(v) ? parseScope(v.scope) : null
    const ok =
      isObj(v) && scope !== null && isId(v.id) && (v.op === 'mul' || v.op === 'div') &&
      isCount(v.at) && isCount(v.correct) && isCount(v.total) && v.correct <= v.total
    if (!p.or(ok, true, false, 'historia testów')) continue
    const r = v as unknown as TestResult
    out.push({ id: r.id, op: r.op, scope: scope!, at: r.at, correct: r.correct, total: r.total })
  }
  return out.slice(-HISTORY_LIMIT)
}

const isId = (v: unknown): v is string => typeof v === 'string' && v.length >= 1 && v.length <= 64

/** Null, gdy nie da się ustalić, czyj to profil. */
export function parseProfile(raw: unknown, p: Problems): Profile | null {
  if (!isObj(raw) || !isId(raw.id)) {
    p.list.push('profil')
    return null
  }
  const nameOk = typeof raw.name === 'string' && isValidName(raw.name)
  return {
    id: raw.id,
    name: p.or(nameOk, nameOk ? cleanName(raw.name as string) : '', 'Bez imienia', 'imię'),
    avatarId: p.or(isAvatarId(raw.avatarId), raw.avatarId as Profile['avatarId'], 'cat', 'awatar'),
    createdAt: p.or(isCount(raw.createdAt), raw.createdAt as number, 0, 'data utworzenia'),
    mastery: parseMastery(raw.mastery, p),
    settings: parseSettings(raw.settings, p),
    history: parseHistory(raw.history, p),
    op: p.or(raw.op === 'mul' || raw.op === 'div', raw.op as Profile['op'], 'mul', 'działanie'),
    lastKind: p.or(raw.lastKind === 'learn' || raw.lastKind === 'test', raw.lastKind as Profile['lastKind'], 'learn', 'tryb'),
  }
}

export function parseProfiles(raw: unknown, p: Problems): Profile[] {
  if (!Array.isArray(raw)) {
    p.list.push('lista profili')
    return []
  }
  const profiles: Profile[] = []
  for (const item of raw) {
    const profile = parseProfile(item, p)
    if (!profile) continue
    if (profiles.some((other) => other.id === profile.id)) p.list.push('powtórzony profil')
    else profiles.push(profile)
  }
  return profiles
}
