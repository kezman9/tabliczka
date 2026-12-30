# Architektura

React, Vite, TypeScript (strict), Tailwind CSS. Statyczna PWA na GitHub Pages, dane tylko w `localStorage`.

## Zależności między modułami

Moduł może importować tylko moduły wymienione w jego wierszu.

| Moduł | Może importować | React |
|---|---|---|
| `math-engine` | nic | nie |
| `mastery` | `math-engine` | nie |
| `session` | `math-engine`, `mastery` | nie |
| `profiles` | `math-engine`, `mastery`, `session` | tylko w `profiles/avatars` |
| `storage` | `math-engine`, `mastery`, `session`, `profiles` | nie |
| `audio` | `math-engine` | nie |
| `visualizers` | `math-engine` | tak |
| `ui` | wszystkie | tak |

`session` jest dodatkiem do struktury z zamówienia. Bez niego przebieg rundy i testu trafiłby do komponentów Reacta.

Publiczne API modułu to jego `index.ts`. Jedyny drugi punkt wejścia to `profiles/avatars/index.ts`, dzięki czemu `storage` nie wciąga Reacta. Reguły pilnuje ESLint.

## Przepływ danych

1. `AppProvider` (`ui`) wczytuje `AppData` przez `storage`.
2. Ekran wysyła akcję do `session`, która jest czystą maszyną stanów.
3. Każda odpowiedź od razu aktualizuje `mastery` profilu, więc zamknięcie aplikacji nie gubi postępu.
4. Zmiana stanu zapisuje się w `localStorage`. Błąd zapisu pokazuje komunikat i nie przerywa ćwiczenia.

## Zapis

Klucz `tabliczka`:

```ts
interface AppData {
  schemaVersion: number
  activeProfileId: string | null
  profiles: Profile[]      // mastery, ustawienia i historia są w profilu
}
```

- Odczyt nie rzuca wyjątku. Uszkodzone pole dostaje wartość domyślną, reszta zostaje.
- Dane z nowszej wersji schematu nie są nadpisywane.
- Historia ma limit 50 testów na profil.

## Eksport i import

- Plik `tabliczka-RRRR-MM-DD.json`: `{ app, schemaVersion, exportedAt, profiles }`. Eksport obejmuje jeden profil lub wszystkie.
- Import jest dwuetapowy: walidacja i podgląd (profile, liczba gwiazdek, data), a dopiero potem zapis.
- W przeciwieństwie do odczytu import jest ścisły: błędny plik jest odrzucany w całości, z powodem po polsku.
- **Scal:** ten sam profil rozpoznajemy po `id`. Dla każdego działania wygrywa nowszy wpis, historia łączy się po `id` testu, ustawienia lokalne zostają.
- **Zastąp:** profile z pliku zastępują wszystkie obecne.
- Przed zapisem powstaje jedna kopia stanu, a po imporcie dostępne jest „Cofnij import”.

## Audio

- Lektor: `speechSynthesis`, głos `pl-*`. Bez polskiego głosu przycisk lektora znika, a Ustawienia wyjaśniają powód. Aplikacja nie czyta obcym głosem.
- Nowa wypowiedź anuluje poprzednią. Wyjście z ekranu anuluje wszystko.
- Efekty: Web Audio, bez plików. Kontekst powstaje po pierwszym dotknięciu.

## PWA

- Precache obejmuje tylko pliki builda. Brak reguł runtime cache.
- Nowa wersja włącza się na ekranie startowym, nigdy w trakcie rundy.

## Ścieżka bazowa i nawigacja

`base` to `/<repo>/` z `GITHUB_REPOSITORY` w Actions, a lokalnie `/`. Ekrany są pod `#/...`, więc odświeżenie działa bez przekierowań na serwerze.

## Publikacja

`.github/workflows/deploy.yml`: push do `main` uruchamia lint, testy, build i publikację na Pages. Workflow używa wyłącznie wbudowanego `GITHUB_TOKEN` z uprawnieniami `contents: read`, `pages: write`, `id-token: write`. Token z `.env` służy tylko do lokalnego `git push`.
