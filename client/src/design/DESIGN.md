# Homelab — design system

Źródło: artefakt „Portfolio — 5 propozycji w stylu rysunku technicznego”, wariant **S2 Homelab**.
Podgląd na żywo: trasa **`/design`** (`src/pages/DesignPage.tsx`).

## Idea
Rysunek techniczny sieci: niebieski tusz na kalce z kratką 24 px, mono do wszystkiego, co techniczne,
czerwone odręczne adnotacje. Strona ma wyglądać jak dokumentacja własnej infrastruktury.

## Pliki
| Plik | Co zawiera |
|---|---|
| `tokens.css` | kolory (jasny/ciemny), typografia, odstępy, układ |
| `base.css` | body z kratką, fokus, reset |
| `ThemeProvider.tsx` | `data-theme` na `<html>`, zapis w localStorage, domyślnie wg systemu |
| `components/index.tsx` | komponenty React |
| `components/components.css` | style komponentów (klasy `hl-*`) |
| `components/status.ts` | typy `Tone`, `ServiceStatus` i mapowanie statusów |

## Tokeny kolorów
| Token | Rola |
|---|---|
| `--c-bg` | tło strony (kalka) |
| `--c-paper` | powierzchnia kart |
| `--c-tint` | wypełnienie pomocnicze, sloty na obraz |
| `--c-grid` | kratka w tle |
| `--c-ink` / `--c-muted` | tekst główny / pomocniczy |
| `--c-line` | linie, obramowania, linki, akcent |
| `--c-soft` | delikatne podziały |
| `--c-red` | adnotacje, „plan”, strefa publiczna |
| `--c-ok` / `--c-off` | status: działa / wyłączone |
| `--c-status-bar` | iOS PWA: pas pod białym tekstem paska stanu (jasny: niebieski tusz, ciemny: tło) |

Komponenty przyjmują `tone`: `line | ok | red | muted | off` (klasa `tone-*` ustawia `--tone`).

## Typografia
- **IBM Plex Sans**: treść i nagłówki.
- **IBM Plex Mono**: etykiety sekcji, tagi, dane, nawigacja.
- **Caveat**: wyłącznie adnotacje (`<Note>`), maksymalnie jedna na sekcję.

## Komponenty
`Container`, `Section` (numerowana „01 · NAZWA”), `Grid`, `Eyebrow`, `Note`, `Card`
(`solid | dashed | strong | flat`), `Tag`, `TagList`, `StatusBadge`, `Button`, `ButtonLink`,
`ThemeToggle`, `NodeRow`, `Flow` (`row | column`, strzałki CSS), `Metric`, `Facts`, `CheckList`,
`TodoList`, `ThenNow`, `Zone`, `ImageSlot`.

## Zasady
1. Linie zamiast cieni: obramowanie 1 px, akcent 2 px, bez `box-shadow`.
2. Zero zaokrągleń, poza jedną odręczną ramką „następne kroki”.
3. Linia ciągła oznacza działa / publiczne, przerywana: prywatne, plan, szkic.
4. Sekcje numerowane jak rysunki, etykieta w mono, wersalikami.
5. Cele dotyku min. 44 px. Fokus: czerwony obrys 2 px.
6. Kolory tylko przez tokeny `--c-*`, nigdy hex w komponentach.

## PWA (iOS)
- Ikony i ekrany startowe generuje `scripts/pwa-assets/generate.sh` z `icon.svg`, `icon-maskable.svg` i `splash.html`.
- Pasek stanu: `black-translucent` + `viewport-fit=cover`. Treść omija notch dzięki `env(safe-area-inset-*)` w `base.css`.
- Podpowiedź instalacji (`src/pwa/IosInstallHint.tsx`) pokazuje się tylko w Safari na iOS, poza trybem aplikacji, do zamknięcia.
