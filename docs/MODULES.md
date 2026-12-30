# Moduły

API jest szkicem do zatwierdzenia. Nazwy mogą się doprecyzować w trakcie, reguły nie.

## math-engine

```ts
type Op = 'mul' | 'div'
interface Fact { op: Op; a: number; b: number }        // div: a = dzielna, b = dzielnik
interface Range { from: number; to: number }
interface Scope { mode: 'range' | 'tables'; a: Range; b: Range; tables: number[] }

factKey(f), parseFactKey(s)                            // 'mul:7:8', 'div:56:7'
answerOf(f), commute(f), explain(f)
factsInScope(op, scope), validateScope(op, scope)
makeChoices(f, rng)                                    // 4 różne odpowiedzi
```

- Granice zakresów: 0–20. Domyślnie 1–10 dla `A` i `B`.
- **Mnożenie:** `a` z zakresu A, `b` z zakresu B.
- **Dzielenie:** dzielnik z zakresu B, **wynik** z zakresu A, dzielna = wynik × dzielnik. Przy 1–10 powstaje więc np. `56÷7`, ale nigdy `57÷7`.
- Dzielnik 0 jest zawsze pomijany. `0÷b` jest dozwolone, gdy zakres A zawiera 0. Zakres bez żadnego działania blokuje start z wyjaśnieniem.
- **Tryb tabliczek:** `×7` to `7×n`, `÷7` to `(7n)÷7`, gdzie `n` pochodzi z zakresu B dla mnożenia i A dla dzielenia.
- **Dystraktory:** typowe pomyłki (sąsiednia wielokrotność, wynik ±1, przestawione cyfry), nieujemne, bez powtórzeń.

## mastery

- 0–3 gwiazdki na działanie `(op, a, b)`. `7×8` i `8×7` mają osobne gwiazdki.
- Poprawnie bez podpowiedzi: +1. Błąd lub koniec czasu: −1, nie mniej niż 0. Poprawnie z podpowiedzią: bez zmian.
- Postęp % = zdobyte gwiazdki / (3 × liczba działań w wybranym zakresie), osobno dla `×` i `÷`.
- Losowanie częściej wybiera działania z mniejszą liczbą gwiazdek.

## session

- **Nauka:** 10 działań. Błędne wraca raz w tej samej rundzie, po co najmniej 2 innych. Powtórka nie zmienia gwiazdek.
- **Test:** 5, 10 lub 20 pytań (domyślnie 10), bez podpowiedzi. Przy limicie czasu przekroczenie oznacza błąd.
- Działania w sesji się nie powtarzają. Gdy zakres jest mniejszy niż sesja, powtórki są dozwolone, ale nie bezpośrednio po sobie.
- **Powtórz tylko błędne:** nowa sesja z samych błędnych działań. Liczy się do gwiazdek.
- Czas jest przekazywany jako argument. Schowanie aplikacji zatrzymuje zegar.

## profiles

- `createProfile`, `renameProfile`, `changeAvatar`, `deleteProfile`, `setActiveProfile`.
- Profil: imię (1–20 znaków), awatar, mastery, ustawienia, historia, ostatnio użyty tryb.
- **Każdy profil można usunąć.** Okno potwierdzenia podaje imię, liczbę gwiazdek i proponuje eksport. Po usunięciu aktywnego profilu aktywny staje się kolejny, a po usunięciu ostatniego pojawia się tworzenie profilu.
- 32 awatary SVG ze wspólnych części (głowa, oczy, paleta), każdy z polską nazwą dla czytnika ekranu.

## storage

- `createRepository(storage)`, `migrate`, `buildExport`, `parseImport`, `previewImport`, `applyImport`, `undoImport`.
- Reguły: `ARCHITECTURE.md`.

## audio

- `numberToWords(0–400)`, `factToSpeech(fact)`: „siedem razy osiem”, „dwadzieścia cztery podzielić przez sześć”.
- `createSpeaker(deps)`: wybór głosu, tempo, anulowanie. `createSfx(deps)`: klik, sukces, delikatny błąd.
- Lektor i efekty włącza się niezależnie.

## visualizers

- `Cubes`, `ArrayGrid`, `Groups`, `NumberLine`, każdy przyjmuje `fact`.
- Dzielenie pokazuje podział całości na równe grupy. Zero ma osobny, zrozumiały rysunek.
- Dla wyniku powyżej 100 `Cubes` i `Groups` zastępuje siatka.

## ui

Ekrany `Home`, `Tables`, `Learn`, `Test`, `Summary`, `Profiles`, `Settings`, wspólne komponenty i `AppProvider`. Opis: `DESIGN.md`.
