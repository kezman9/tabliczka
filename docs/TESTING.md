# Testowanie

## Zasada

W trakcie kroku uruchamiaj tylko testy zmienianego modułu:

```
npx vitest run src/modules/math-engine
```

`npm run check` (typy, lint, wszystkie testy, build) uruchamiaj raz, na końcu. To samo robi CI przed publikacją.

## Szablon

Test leży obok kodu: `src/modules/<moduł>/<plik>.test.ts`. Importuje z `./index`, żeby sprawdzać publiczne API.

```ts
import { describe, expect, it } from 'vitest'
import { answerOf, factsInScope } from './index'

describe('factsInScope: dzielenie', () => {
  it('nigdy nie tworzy dzielenia przez zero', () => {
    const scope = { a: { from: 0, to: 3 }, b: { from: 0, to: 3 } }
    const facts = factsInScope('div', { mode: 'range', tables: [], ...scope })
    expect(facts.every((f) => f.b !== 0 && Number.isInteger(answerOf(f)))).toBe(true)
  })
})
```

- Losowość: stały generator przekazany jako argument, nigdy `Math.random`.
- Czas: liczba przekazana jako argument.
- `Storage`, `speechSynthesis`, `AudioContext`: proste atrapy przekazane jako zależności.

## Co musi być sprawdzone

| Moduł | Minimum |
|---|---|
| `math-engine` | zakresy z 0, brak dzielenia przez 0, wyniki całkowite, 4 różne odpowiedzi dla każdego działania 0–20 |
| `mastery` | +1, −1, granice 0 i 3, podpowiedź, procent dla pustego zakresu |
| `session` | powrót błędnego działania, mały zakres, koniec czasu, powtórka błędnych |
| `profiles` | usunięcie aktywnego i ostatniego profilu, 30+ unikalnych awatarów |
| `storage` | uszkodzony zapis, migracja, odrzucony plik, scalanie, zastąpienie, cofnięcie |
| `audio` | liczebniki, brak polskiego głosu, anulowanie |
| `visualizers` | liczba elementów zgodna z działaniem, zero |
| `ui` | pełna Nauka i Test, usunięcie profilu, podgląd importu |

## Kontrola w przeglądarce

360×740 i 740×360, jasny i ciemny motyw, obsługa klawiaturą, ograniczony ruch, odświeżenie pod `/<repo>/#/...`.
