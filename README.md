# Accessibility Widget

Ein eigenständiges, frameworkfreies Barrierefreiheits-Widget für Websites. Der Quellcode ist in TypeScript geschrieben und wird mit esbuild zu zwei eigenständigen Browser-Skripten gebaut: `dist/accessibility-widget.js` (lesbar) und `dist/accessibility-widget.min.js` (minifiziert). Beide Builds sind IIFEs und benötigen zur Laufzeit keine Abhängigkeiten.

## Funktionen

- Profile für Sehbehinderung, Dyslexie, ADHS, Motorik, Kognition und Epilepsie
- Darstellungsoptionen: Kontrast, Schriftgröße, Zeilen-/Buchstaben-/Wortabstände, Ausrichtung, Schriften und Farbthemen
- Lesehilfen: Lesefortschritt, Lesezeit, Leselineal, Fokusmaske, Lupe, Absatz-/Überschriftenhervorhebung und Seiten-gliederung
- Sprachausgabe mit Geschwindigkeitsregelung und optionaler Satzmarkierung
- Ablenkungsreduktion, Bionic Reading, zusammenklappbare lange Absätze und Fokus-Timer
- Einstellungen und aktives Profil werden in `localStorage` gespeichert und automatisch wiederhergestellt
- Automatische Anpassung an das helle oder dunkle Farbschema des Systems, alternativ fest einstellbar
- Tastaturbedienbare Oberfläche im Shadow DOM und Unterstützung für `prefers-reduced-motion`

Einige Funktionen hängen von Browser-APIs ab, unter anderem Web Speech API, Web Audio API und CSS Custom Highlight API.

## Voraussetzungen

- Node.js 18 oder neuer (die CI verwendet Node.js 20)
- npm (ist Bestandteil von Node.js)

Für die Nutzung im Browser ist nur ein Build nötig; es gibt keine Laufzeitabhängigkeiten.

## Installation

```bash
npm install
```

## Entwicklung

```bash
npm run dev
```

Der Watch-Modus baut bei jeder Änderung unter `src/` automatisch neu.

## Build

```bash
npm run build
```

Erzeugt `dist/accessibility-widget.js` und `dist/accessibility-widget.min.js`.

## Typprüfung

```bash
npm run typecheck
```

Führt TypeScript gemäß `tsconfig.json` mit `strict` und `noEmit` aus.

## Tests

- `npm test` baut das Widget und führt anschließend die Unit-Tests (`tests/*.test.mjs`) mit dem integrierten Node-Test-Runner aus (State-Migration, i18n-Schlüssel, Build-Artefakte).
- `npm run test-server` startet den lokalen Testserver unter `http://localhost:4173` (änderbar über die Umgebungsvariable `PORT`). Er lädt eine Zielseite über einen lokalen Proxy und fügt den Widget-Build ein; weitere Pfade der Zielseite laufen durch dieselbe Proxy-Sitzung. Über das Menü unten rechts kann die Adresse geändert, die Zielseite zurückgesetzt und das Widget vorübergehend ausgeblendet werden. Der Testserver benötigt einen vorhandenen Build und bricht anderenfalls mit einem Hinweis auf `npm run build` ab.

Der Testserver ist nur für Entwicklung und manuelle Prüfung gedacht, nicht für den produktiven Einsatz.

## Einbindung

Für eine lokale oder selbst gehostete Kopie:

```html
<script src="dist/accessibility-widget.min.js" defer></script>
```

Das Widget initialisiert sich automatisch, sobald das Dokument bereit ist. Wer die lesbare Variante benötigt, bindet `dist/accessibility-widget.js` ein. Für bestehende Einbindungen unter der alten URL wird dieselbe lesbare Variante beim Build zusätzlich nach `accessibility-widget.js` im Repository-Root kopiert; neue Einbindungen sollten den `dist/`-Pfad verwenden.

### CDN

```html
<script src="https://cdn.jsdelivr.net/gh/Projekt-Ansichtssache/accessibility-widget@main/dist/accessibility-widget.min.js" defer></script>
```

Alternativ direkt über GitHub:

```
https://raw.githubusercontent.com/Projekt-Ansichtssache/accessibility-widget/main/dist/accessibility-widget.min.js
```

Für Produktionsumgebungen sollte die CDN-URL auf einen geprüften Commit statt auf `main` festgelegt werden.

### Selbst hosting

Kopiere `dist/accessibility-widget.min.js` in dein Webprojekt und binde die Datei mit einem `<script>`-Tag ein. Die Datei muss mit einem JavaScript-MIME-Typ ausgeliefert werden. Weitere Dateien oder externe Anfragen sind nicht nötig.

## Browser-Erweiterung

`.github/workflows/sync-extension.yml` baut das Widget und kopiert `dist/accessibility-widget.min.js` in das Erweiterungs-Repository nach `vendor/accessibility-widget.js` (im Workflow-Checkout `extension/vendor/accessibility-widget.js`). Anschließend wird ein Pull Request gegen `main` erstellt oder ein bestehender aktualisiert.

## Internationalisierung

Die Übersetzungen liegen in `src/i18n/de.json` und `src/i18n/en.json` und verwenden semantische Keys wie `openSettings`, `settingsDialog` oder `textSize`. `src/i18n/index.ts` stellt die Übersetzungsfunktion bereit; fehlt ein Key in Englisch, wird der deutsche Text als Fallback verwendet. Standardmäßig erkennt das Widget die Browsersprache automatisch (`language: "auto"`) und fällt bei unbekannten Sprachen auf Deutsch zurück. Die Wörterbücher werden beim Build in das Skript eingebettet; zur Laufzeit werden keine Sprachdateien nachgeladen.

## Speicherung und Kapselung

Einstellungen werden als JSON unter dem `localStorage`-Key `a11y-widget-state` gespeichert. Das Widget erzeugt am Ende von `<body>` einen Host mit der ID `a11y-widget-root` und rendert seine Oberfläche in einem offenen Shadow Root. Dadurch sind Widget-Markup und -Styles von der Seite getrennt. Globale Anpassungen wie Schriftgröße oder Filter werden über CSS-Klassen auf der Seite angewendet, ohne den Widget-Host zu verändern.

## Projektstruktur

```text
.
├── build.mjs, build-options.mjs, watch.mjs   # esbuild-Build und Watch-Modus
├── test-server.js                            # lokaler Proxy-Testserver
├── package.json, tsconfig.json               # Skripte und TypeScript-Konfiguration
├── src/
│   ├── index.ts                              # Einstiegspunkt des Bundles
│   ├── core/                                 # config.ts, events.ts, language.ts, state.ts, storage.ts
│   ├── features/                             # bionic-reading.ts, contrast.ts, dynamic-content.ts,
│   │                                         # focus-mode.ts, motion-reduction.ts, page-outline.ts,
│   │                                         # pomodoro.ts, reading-magnifier.ts, reading-progress.ts,
│   │                                         # reading-ruler.ts, reading-time.ts, text-adjustments.ts,
│   │                                         # text-to-speech.ts
│   ├── i18n/                                 # de.json, en.json, index.ts
│   ├── presets/                              # accessibility.ts
│   ├── styles/                               # fonts.ts, global.ts, widget.ts
│   ├── types/                                # config.ts, features.ts, i18n.ts, index.ts, state.ts
│   └── ui/                                   # controls.ts, panel.ts, tabs.ts, theme.ts, widget.ts
├── dist/                                     # Build-Ausgabe: accessibility-widget.js, accessibility-widget.min.js
└── .github/workflows/                        # build.yml, sync-extension.yml
```

## Continuous Integration

`.github/workflows/build.yml` prüft bei Push und Pull Request Typen, Build und Tests. `.github/workflows/sync-extension.yml` baut das minifizierte Build und überträgt es in die Browser-Erweiterung.

## Lizenz

[MIT](LICENSE)
