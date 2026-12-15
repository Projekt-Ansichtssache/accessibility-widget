# Epilepsie-Profil – priorisierter Umsetzungsplan

Dies ist ein internes Planungsdokument. Es beschreibt, welche Maßnahmen für das Epilepsie-Profil des Accessibility-Widgets umgesetzt werden können, und welche Grenzen bestehen. Es werden keine Garantien für Anfallsfreiheit übernommen.

## 1. Ziel und Abgrenzung

### Ziel

Personen mit photosensitiver Epilepsie und Bewegungsempfindlichkeit durch das Widget besser schützen. Das soll erreicht werden durch:

- Unterdrückung von CSS-Animationen und -Transitions auf der Host-Seite (außerhalb des Widgets),
- Pausieren von `<video autoplay>` und bekannten Carousels (Swiper, Slick),
- Respektieren von `prefers-reduced-motion`,
- Ein konsolidiertes Preset, das mit einem Klick mehrere schützende Einstellungen aktiviert.

### Was das Widget NICHT leisten kann (ehrlicher Hinweis)

Das Widget kann **keine Garantie für Anfallsfreiheit** geben. Folgendes liegt außerhalb der technischen Möglichkeiten eines dependency-freien IIFE-Bundles auf fremden Seiten:

- **Animierte GIFs, APNG, animiertes WebP**: Es gibt keine native Browser-API, um einzelne Frames zu extrahieren oder anzuhalten.
- **Cross-Origin `<iframe>` (YouTube, Vimeo etc.)**: Same-Origin-Policy verhindert den Zugriff auf den iframe-Inhalt.
- **`<canvas>`, WebGL, `requestAnimationFrame`-Schleifen**: Keine Möglichkeit, fremde Render-Loops zu unterbrechen.
- **SVG-SMIL (`<animate>`) und Lottie**: Nicht erfasst durch CSS-Selektoren oder JS-APIs des Widgets.
- **Statische Streifen-/Schachbrettmuster** (Pattern-sensitive Epilepsie): Keine Mustererkennung im Widget.
- **Laufzeit-Blitz-Erkennung per Frame-Analyse**: CORS blockiert den Canvas-Zugriff auf fremde Medien; Performance-Kosten wären zu hoch.

Das Widget ergänzt die barrierefreie Gestaltung der Host-Seite, ersetzt sie nicht. Der Seitenbetreiber bleibt verantwortlich für blitzfreie Inhalte, kontrastarme Muster und steuerbare Animationen.

## 2. Maßnahmen in Phasen

### Phase 1 – Quick Wins (geringer Aufwand, hoher sichtbarer Effekt)

#### 1.1 `animation-duration` auf `0s` statt `0.001s` und `animation: none` für Pseudo-Elemente

**Beschreibung:** Im CSS für `body.a11y-profile-epilepsie` (und `@media prefers-reduced-motion`) soll `animation-duration: 0s` anstelle von `0.001s` verwendet werden, ergänzt durch `animation: none` für `::before`/`::after`, sodass Animationen vollständig unterbunden statt nur auf einen Durchlauf begrenzt sind.

**Betroffene Dateien:**

- `src/styles/global.ts` (Zeilen ~111–138)

**Funktionen, die geändert werden:**

- CSS-Regelblöcke für `body.a11y-profile-epilepsie > :not(#a11y-widget-root)` und `@media (prefers-reduced-motion: reduce)`

**Akzeptanzkriterien:**

- Computed Style von Host-Seiten-Elementen zeigt `animation-duration: 0s` (nicht `0.001s`).
- `::before`/`::after` Pseudoelemente sind explizit mit `animation: none` abgedeckt.
- Bestehende Tests (`contrast.test.mjs`) werden angepasst, um `0s` statt `0.001s` zu prüfen.

**Testidee:**

- Unit-Test in `contrast.test.mjs`: Extrahiere den CSS-Block für `body.a11y-profile-epilepsie` und prüfe auf `/animation:\s*none/` sowie `/animation-duration:\s*0s/`.

#### 1.2 `animation-play-state: paused` für das Epilepsie-Profil hinzufügen

**Beschreibung:** Aktuell wird bei `reduce-distractions` (`animation-play-state: paused`) gearbeitet, beim Profil `epilepsie` jedoch nur `animation-iteration-count: 1` und `animation-duration: 0.001s` gesetzt. Laufende Endlosanimationen sollten sofort eingefroren werden.

**Betroffene Dateien:**

- `src/styles/global.ts`

**Funktionen, die geändert werden:**

- CSS-Selektor `body.a11y-profile-epilepsie > :not(#a11y-widget-root)`, `*`, `*::before`, `*::after`

**Akzeptanzkriterien:**

- Bei aktivem Profil `epilepsie` laufende CSS-Animationen werden pausiert (`animation-play-state: paused`), nicht nur auf einen Durchlauf reduziert.
- Keine Regression bei `reduce-distractions`.

**Testidee:**

- Unit-Test prüft, dass `animation-play-state: paused` im CSS-String für `epilepsie` vorhanden ist.

### Phase 2 – Kernfunktionen (mittlerer Aufwand, hoher Nutzen)

#### 2.1 Eigenes Preset `PROFILE_PRESETS.epilepsie`

**Beschreibung:** Hinzufügen eines Presets für das Profil `epilepsie` in `src/presets/accessibility.ts`. Sinnvolle Kombination z. B.:

- `reduceDistractions: true`
- `reducedSaturation: true` (oder `grayscale: false`, um Farbe nicht komplett zu entfernen, aber zu dämpfen)
- `colorTheme: "soft"` oder `"muted"`
- `calmNotifications: true`
- `readingProgress: false` (keine animierte Lesefortschrittsanzeige)
- `linkHighlight: false`, `headingHighlight: false` (weniger plötzliche visuelle Änderungen)

**Betroffene Dateien:**

- `src/presets/accessibility.ts`
- `src/ui/controls.ts` (Profilwechsel-Handler wendet Preset an)
- `src/core/config.ts` (falls neue `DEFAULTS`-Felder nötig sind)
- `src/types/state.ts` (falls neue `WidgetState`-Felder eingeführt werden)

**Funktionen, die geändert/erstellt werden:**

- `PROFILE_PRESETS.epilepsie` neu hinzufügen
- `controls.ts`: `else`-Zweig (Zeilen ~236–248) wendet Preset an, wenn `preset` existiert

**Akzeptanzkriterien:**

- Aktivieren des Profils `epilepsie` über den Profil-Button wendet die Preset-Werte an.
- Wechsel von einem anderen Profil auf `epilepsie` setzt die Schlüssel des alten Presets auf `DEFAULTS` zurück (vorhandenes Verhalten bleibt konsistent).
- `state.test.mjs` prüft, dass `epilepsie`-Preset-Werte korrekt zugeordnet werden.

**Testidee:**

- Test in `state.test.mjs` oder neuer Test: `normalizeState` mit `profile: "epilepsie"` und Preset-Werten.
- Manuelle Prüfung: Profil aktivieren, State inspektieren, Preset-Werte sind aktiv.

#### 2.2 Neue Zustandsfelder inkl. Migration bestehender gespeicherter Zustände

**Beschreibung:** Falls neue Einstellungen eingeführt werden (z. B. `epilepsyReduceFlashing`, `epilepsyReduceContrast`), müssen diese in `WidgetState`, `DEFAULTS`, `normalizeState()` und `migrateState()` ergänzt werden.

**Betroffene Dateien:**

- `src/types/state.ts` (`WidgetState`-Interface)
- `src/core/config.ts` (`DEFAULTS`)
- `src/core/state.ts` (`normalizeState`, `migrateState`)

**Funktionen, die geändert werden:**

- `normalizeState`: neue Felder mit Fallback auf `DEFAULTS`
- `migrateState`: alte Zustände unter `a11y-widget-state` bereinigen (z. B. `profile: "epilepsie"` zurücksetzen, falls nicht mehr sinnvoll, oder neue Defaults schreiben)

**Akzeptanzkriterien:**

- Alte gespeicherte Zustände (`localStorage` Key `a11y-widget-state`) laden ohne Crash.
- Neue Felder haben definierte Defaultwerte (`false` bzw. Preset-abhängig).
- Migration schreibt ggf. korrigierten Zustand zurück in `localStorage`.

**Testidee:**

- `state.test.mjs`: Test für `migrateState` mit altem Zustand (ohne neue Felder) und neuem Zustand (mit neuen Feldern).
- Prüfung, dass `booleanValue` und `numberValue` Fallbacks greifen.

#### 2.3 i18n-Schlüssel für alle 5 Locales

**Beschreibung:** Neue Übersetzungs-Schlüssel für Epilepsie-Einstellungen und Preset-Beschreibung in allen Locales einfügen und `npm run i18n:generate` ausführen.

**Betroffene Dateien:**

- `src/i18n/en-US.json` (Quelle)
- `src/i18n/de-DE.json`
- `src/i18n/es-ES.json`
- `src/i18n/fr-FR.json`
- `src/i18n/nl-NL.json`
- `scripts/generate-i18n.mjs` (nur ausführen, nicht ändern)

**Akzeptanzkriterien:**

- Schlüsselgleichheit zwischen allen Locales und `en-US` (geprüft durch `tests/i18n.test.mjs`).
- Platzhalter in Übersetzungen passen zur Quelle.
- `npm run i18n:generate` läuft fehlerfrei durch.

**Testidee:**

- `npm run i18n:generate` und anschließend `npm test` (insbesondere `i18n.test.mjs`).

### Phase 3 – Optionale Erweiterungen (höherer Aufwand, feingranulare Kontrolle)

#### 3.1 Eigener Panel-Abschnitt „Epilepsie-Einstellungen“

**Beschreibung:** Analogue zu den `profile-disclosure`-Blöcken in `src/ui/panel.ts` einen eigenen Abschnitt für Epilepsie-spezifische Toggles (z. B. nur Animationen, nur Videos, nur Graustufen, nur reduzierte Sättigung).

**Betroffene Dateien:**

- `src/ui/panel.ts` (neuer `<details>`-Block im `#tab-reading` oder eigenständig)
- `src/ui/widget.ts` (`syncUI` für neue `data-`-Attribute auf `host`, falls nötig)
- `src/styles/widget.ts` (Styles für neue Panel-Einstellungen)
- `src/features/*` (neues Modul nach Muster `createXyz`, z. B. `createEpilepsyProtection.ts`)

**Funktionen, die erstellt werden:**

- Neues Feature-Modul `createEpilepsyProtection(getState, getHost)` mit `apply()`, `resume()`.
- Einbindung in `widget.ts` (`createWidget`) und Aufruf über `applyChange`.

**Akzeptanzkriterien:**

- Im Panel ist ein Abschnitt „Epilepsie-Einstellungen“ sichtbar (oder im Preset-Bereich integriert).
- Toggles wirken auf Host-Seite (z. B. `data-epilepsy-mode` auf Host).
- Neue Toggles überschreiben nicht ungewollt andere Einstellungen.

**Testidee:**

- `panel-accessibility.test.mjs`: Prüfung auf neue `data-toggle`-Attribute im Markup.
- Neue Feature-Tests mit `node:test` und Mocks für `window`/`document`.

#### 3.2 MutationObserver-Last und Performance auf großen Seiten prüfen/konsolidieren

**Beschreibung:** Aktuell laufen zwei `MutationObserver` (einer in `motion-reduction.ts` auf `document.documentElement`, einer in `dynamic-content.ts` auf `document.body`). Bei großen Seiten oder häufigen DOM-Änderungen (SPA-Routing) kann das Main-Thread blockieren.

**Betroffene Dateien:**

- `src/features/motion-reduction.ts`
- `src/features/dynamic-content.ts`

**Funktionen, die geprüft werden:**

- `updateMediaObserver` und `createDynamicContent` Observer-Logik

**Akzeptanzkriterien:**

- Keine spürbare Performance-Verschlechterung auf Seiten mit >1000 DOM-Knoten.
- Observer werden nur aktiviert, wenn `shouldReduceMotion()` bzw. `reduceMotion` true ist (bereits vorhanden, soll beibehalten werden).

**Testidee:**

- Test mit künstlich großem DOM und häufigen `appendChild`-Aufrufen, Zeitmessung der Observer-Callbacks.

## 3. Neue Zustandsfelder inkl. Migration

| Feld                     | Typ       | Default | Beschreibung                                                                     |
| ------------------------ | --------- | ------- | -------------------------------------------------------------------------------- |
| `epilepsyReduceFlashing` | `boolean` | `false` | Reduziert blinkende Inhalte, soweit technisch möglich (CSS-Animationen, Videos). |
| `epilepsyReduceContrast` | `boolean` | `false` | Dämpft großflächige Kontrastwechsel (z. B. `reducedSaturation`).                 |
| `epilepsyPauseMedia`     | `boolean` | `true`  | Pausiert `<video autoplay>` und bekannte Carousels.                              |

**Migration in `migrateState()`:**

- Bestehende Zustände unter `localStorage` Key `a11y-widget-state` enthalten diese Felder nicht.
- `normalizeState()` füllt fehlende Felder mit `DEFAULTS`.
- `migrateState()` kann optional veraltete Kombinationen bereinigen (z. B. `profile: "epilepsie"` ohne gesetztes `reduceDistractions` wird durch Preset ergänzt).
- Bei Strukturänderungen wird `writeStoredState(state)` aufgerufen, um den korrigierten Zustand zu persistieren.

**Risiko:** Wenn `DEFAULTS` für neue Felder geändert werden, sind alte gespeicherte Zustände möglicherweise inkonsistent. `migrateState()` muss deshalb sorgfältig getestet werden.

## 4. Neue/zu ändernde i18n-Schlüssel (alle Locales)

| Schlüssel                 | en-US                     | de-DE                            | es-ES                          | fr-FR                                     | nl-NL                         | Status            |
| ------------------------- | ------------------------- | -------------------------------- | ------------------------------ | ----------------------------------------- | ----------------------------- | ----------------- |
| `epilepsyProfile`         | Epilepsy                  | Epilepsie                        | Epilepsia                      | Épilepsie                                 | Epilepsie                     | existiert bereits |
| `enableEpilepsyProfile`   | Enable epilepsy profile   | Profil Epilepsie aktivieren      | Activar perfil de epilepsia    | Activer le profil épilepsie               | Epilepsieprofiel inschakelen  | existiert bereits |
| `epilepsySettings`        | Epilepsy settings         | Epilepsie-Einstellungen          | Configuración de epilepsia     | Réglages épilepsie                        | Epilepsie-instellingen        | neu               |
| `epilepsyReduceAnimation` | Reduce animations         | Animationen reduzieren           | Reducir animaciones            | Réduire les animations                    | Animaties verminderen         | neu               |
| `epilepsyReduceFlashing`  | Reduce flashing           | Blitze reduzieren                | Reducir destellos              | Réduire les flashs                        | Flitsen verminderen           | neu               |
| `epilepsyReduceMotion`    | Reduce motion             | Bewegung reduzieren              | Reducir movimiento             | Réduire le mouvement                      | Beweging verminderen          | neu               |
| `epilepsyReduceContrast`  | Reduce contrast flashes   | Kontrastblitze reduzieren        | Reducir destellos de contraste | Réduire les éclairs de contraste          | Contrastflitsen verminderen   | neu               |
| `epilepsyPauseMedia`      | Pause media on activation | Medien bei Aktivierung pausieren | Pausar medios al activar       | Mettre les médias en pause à l'activation | Media pauzeren bij activering | neu               |

**Hinweis:** Nach Änderung der JSON-Dateien muss `npm run i18n:generate` ausgeführt werden. `tests/i18n.test.mjs` prüft Schlüsselgleichheit und Platzhalter mit `en-US` als Quelle.

## 5. Doku-Änderungen

| Datei                                                | Änderung                                                                                                                                         |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `docs/src/content/docs/features/profiles.md`         | Beschreibt Epilepsie derzeit als „ohne Preset“. Nach Einführung von `PROFILE_PRESETS.epilepsie` aktualisieren und auf das neue Preset verweisen. |
| `docs/src/content/docs/features/focus-and-motion.md` | Ergänzung über Epilepsie-spezifische Bewegungsreduktionen (CSS, `shouldReduceMotion`, neue Toggles).                                             |

## 6. Offene Fragen und Risiken

| Risiko / Frage                                       | Beschreibung                                                                                                                                                                                                                        |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Keine Garantie für Anfallsfreiheit**               | Das Widget kann nicht alle blitzenden oder bewegenden Inhalte auf fremden Seiten erkennen oder stoppen (GIFs, iframes, Canvas, SVG-SMIL). Nutzer müssen darauf hingewiesen werden.                                                  |
| **`animationend` / `transitionend` auf Host-Seiten** | `animation-duration: 0s` oder `animation: none` kann JavaScript-Logik auf der Host-Seite brechen, die auf diese Events wartet (z. B. Menüs, Slider). Sorgfältiges Abwägen zwischen `0.001s` und `0s`.                               |
| **CORS bei iframes und Medien**                      | Cross-Origin-Inhalte können nicht analysiert oder gesteuert werden. YouTube/Vimeo-iframes bleiben außen vor.                                                                                                                        |
| **Performance großer Seiten**                        | Zwei `MutationObserver` mit `subtree: true` können auf sehr großen DOMs Main-Thread blockieren. Performance-Test vor Release erforderlich.                                                                                          |
| **Preset-Überschreibung beim Profilwechsel**         | Beim Wechsel auf `epilepsie` werden alle Schlüssel des vorherigen Presets auf `DEFAULTS` zurückgesetzt (`controls.ts` Zeilen ~226–232). Nutzer verlieren manuelle Einstellungen des alten Profils.                                  |
| **Datenschutz / CSP**                                | Neue Features dürfen keine Netzwerkzugriffe oder zusätzlichen Inline-Styles erfordern (außer bestehendem Shadow-DOM-Stil via `textContent`). Inline-Styles in der Host-Seite könnten strenge `style-src` CSP-Richtlinien verletzen. |
| **i18n-Schlüsselgleichheit**                         | Alle 5 Locales müssen identische Schlüssel enthalten. Fehlende Schlüssel brechen `tests/i18n.test.mjs`.                                                                                                                             |

## Checks vor einem PR

Folgendes muss erfolgreich durchlaufen:

1. `npm run typecheck` (TypeScript strict, `noUnusedLocals`, `tsc --noEmit`)
2. `npm test` (Build + `node --test tests/*.test.mjs`, alle Tests grün)
3. `npm run lint` (ESLint)
4. `npm run format:check` (Prettier)

Zusätzlich empfohlen:

- Manuelle Prüfung, dass `tests/i18n.test.mjs` die Schlüsselgleichheit aller 5 Locales bestätigt.
- Manuelle Prüfung, dass gespeicherte Zustände (`a11y-widget-state`) nach einer Migration noch ladbar sind (`migrateState`).
- Prüfung, dass globale CSS-Änderungen in `src/styles/global.ts` keine kritischen Host-Seiten-Funktionen zerstören.
