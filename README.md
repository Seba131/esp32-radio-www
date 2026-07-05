# E-Radio ESP32 — strona WWW projektu

Strona promująca radio internetowe na **ESP32-S3 N16R8** z trzema językami (PL / EN / FR).

## Struktura

```
Strona WWW/
├── index.html        — cała strona (jedna podstrona)
├── css/style.css     — style (ciemny motyw neonowy)
├── js/i18n.js        — tłumaczenia PL / EN / FR
├── js/app.js         — animacje, przełącznik języka, galeria (lightbox)
├── assets/img/       — zdjęcia (zoptymalizowane, max 1600 px)
└── firmware/         — (opcjonalnie) własne pliki .bin do udostępnienia
```

## Jak uruchomić lokalnie

Wystarczy otworzyć `index.html` w przeglądarce, albo:

```
python -m http.server 8090
```

i wejść na http://localhost:8090

## Jak opublikować (GitHub Pages — za darmo)

1. Utwórz nowe repozytorium na GitHub, np. `esp32-radio-www`.
2. Wgraj do niego całą zawartość tego folderu (bez `.claude/`).
3. W ustawieniach repo: **Settings → Pages → Source: Deploy from a branch → main → / (root)**.
4. Po chwili strona będzie pod adresem `https://seba131.github.io/esp32-radio-www/`.

## Zmiana języka

Przyciski **PL / EN / FR** w nagłówku. Wybór zapisuje się w przeglądarce
(localStorage) — przy kolejnej wizycie strona pamięta język.
Wszystkie teksty są w `js/i18n.js` — żeby coś poprawić, edytuj tylko ten plik.

## Pliki firmware

Sekcja „Pliki" linkuje bezpośrednio do plików z instalatora
(`seba131.github.io/esp32-radio-installer`). Po wydaniu nowej wersji firmware
zaktualizuj w `index.html` / `js/i18n.js`:

- numer wersji (`v1.0.3`) i datę wydania,
- wpis w „Historii zmian".

Jeśli chcesz hostować pliki .bin bezpośrednio na tej stronie, wrzuć je do
folderu `firmware/` i zmień linki w tabeli w `index.html` na np. `firmware/firmware.bin`.
