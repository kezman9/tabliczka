# Wygląd i ekrany

## Kierunek: klocki

Pełne, żywe kolory, grube krawędzie i kafle z ciemniejszym dolnym bokiem, który znika po naciśnięciu. Ten sam klocek jest kaflem odpowiedzi, kostką w wizualizacji i polem macierzy.

- **Kolory** są zmiennymi CSS w `src/index.css`. Mnożenie jest niebieskie, dzielenie pomarańczowe, gwiazdki żółte. Zieleń i czerwień oznaczają wynik odpowiedzi, a czerwień także przycisk kasowania danych.
- **Kontrast:** tekst co najmniej 4,5:1, krawędzie elementów co najmniej 3:1, w obu motywach.
- **Motyw:** jasny, ciemny lub systemowy, zapisany w profilu.
- **Pismo:** jeden czytelny, zaokrąglony krój z polskimi znakami, dołączony lokalnie. Działanie jest największym elementem ekranu.
- **Układ:** w pionie działanie nad kaflami 2×2, w poziomie obok siebie. Od 320 px szerokości bez przewijania w bok, oprócz macierzy.
- **Ruch:** wciśnięcie kafla i pojawienie się gwiazdki. Bez konfetti i animacji w tle.

## Ekrany

| Ekran | Zawartość |
|---|---|
| Start | profil z awatarem, przełącznik `A×B` / `A÷B`, pasek postępu, duży „Szybki start” z opisem ostatniego trybu i zakresu, nawigacja |
| Tablice | wybór liczby, lista działań z gwiazdkami i `=`; przełącznik na macierz |
| Macierz | tabela Pitagorasa, 4 poziomy koloru z legendą, przyklejone nagłówki; dotknięcie otwiera podgląd |
| Podgląd działania | działanie, wynik, gwiazdki, wizualizacja, odsłuch, „To samo co 8×7” |
| Nauka | postęp rundy, działanie, 4 kafle, „Pokaż obrazek”, odsłuch |
| Test | postęp, pasek czasu (jeśli włączony), działanie, 4 kafle |
| Podsumowanie | poprawne, błędne, %, lista odpowiedzi, „Powtórz tylko błędne”, „Powtórz” |
| Profile | lista, dodawanie, edycja, usuwanie |
| Ustawienia | motyw, lektor, efekty, timer, zakres, wizualizacje, eksport i import |

## Odpowiedź

- **Dobrze:** kafel zielony ze znakiem ✓, dźwięk, po około 1 s następne pytanie.
- **Źle:** wybrany kafel z ✕, poprawny podświetlony na zielono. Następne pytanie dopiero po „Dalej”.
- **Nauka** dodaje wyjaśnienie, np. „7×8 = 7×7 + 7 = 49 + 7 = 56” albo „8×7 to też 56”.
- **Test** pokazuje sam wynik. Wyjaśnienia są na liście odpowiedzi.

## Podpowiedź w Nauce

Obrazek jest domyślnie ukryty. Odsłonięcie go przed odpowiedzią to podpowiedź, więc poprawna odpowiedź nie daje wtedy gwiazdki. Po odpowiedzi można go oglądać bez skutków. Lektor nie jest podpowiedzią.

## Wartości domyślne

| Ustawienie | Wartość |
|---|---|
| zakres | A 1–10, B 1–10 |
| test | 10 pytań |
| timer | wyłączony; po włączeniu 15 s (5–60 s) |
| lektor | włączony, czyta działanie w Nauce, w Teście po dotknięciu |
| efekty dźwiękowe | włączone |
| wizualizacja | kostki |
| motyw | systemowy |
