# Instrukcja dla agentów

„Tabliczka” to polska aplikacja PWA do nauki mnożenia i dzielenia dla dziecka w wieku 8–9 lat. Bez backendu, reklam i analityki.

## Przeczytaj przed zmianą

| Zmieniasz | Przeczytaj |
|---|---|
| logikę w `src/modules/*` | `docs/MODULES.md` (API i reguły modułu) |
| zależności, zapis danych, PWA, publikację | `docs/ARCHITECTURE.md` |
| ekrany i wygląd | `docs/DESIGN.md` |
| testy | `docs/TESTING.md` |

Stan prac i kolejność kroków: `docs/IMPLEMENTATION_PLAN.md`.

## Zasady

1. Pracuj w jednym module naraz i uruchamiaj tylko jego testy: `npx vitest run src/modules/<moduł>`.
2. Pełny przebieg (`npm run check`) uruchamiaj na końcu całej pracy. Poza tym robi to CI.
3. Moduł importuj wyłącznie przez jego `index.ts`. Kierunek zależności sprawdza `eslint.config.js`. Nie wyłączaj reguły, tylko przenieś kod.
4. `math-engine`, `mastery`, `session`, `storage` i dane `profiles` nie importują Reacta. Losowość, czas i `Storage` są argumentami.
5. Zmiana kształtu zapisu wymaga podniesienia `SCHEMA_VERSION`, migracji i testu w `storage`.
6. Cel dotykowy ma co najmniej 56 px (wyjątek: komórki macierzy). Animacje respektują `prefers-reduced-motion`.
7. Wyniku nie przekazuje sam kolor: zawsze także ikona i tekst.
8. Nazwy w kodzie są po angielsku, teksty interfejsu po polsku.
9. `.env` zawiera token. Nie wypisuj go, nie commituj i nie używaj w aplikacji ani w workflow.
10. Repozytorium jest publiczne. Nie umieszczaj w nim imienia dziecka ani eksportów postępów.
11. Domek na ekranie startowym prowadzi do Polany (https://kezman9.github.io/), wspólnej strony z grami. Zostaw go tam i nie dodawaj w trakcie gry.
