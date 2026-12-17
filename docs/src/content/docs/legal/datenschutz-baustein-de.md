---
title: "Datenschutz-Bausteine für das Accessibility Widget (Entwurf)"
---

> **Formulierungsvorschlag – vor Veröffentlichung prüfen lassen.** Die folgenden Texte sind keine Rechtsberatung und keine fertige Datenschutzerklärung. Die jeweils verantwortliche Stelle muss sie an die tatsächliche Einbindung, die übrigen Website-Dienste und die eigene Datenschutzinformation anpassen und durch ihre Datenschutzbeauftragten bzw. rechtliche Beratung prüfen lassen.

## Variante A: Vereinswebsite (hagener-sv.de)

### Darstellungseinstellungen des Accessibility Widgets

Auf dieser Website können Sie mit dem Accessibility Widget Darstellungs- und Leseeinstellungen anpassen. Ihre Auswahl wird ausschließlich in Ihrem Browser im lokalen Speicher der Website (`localStorage`, Schlüssel `a11y-widget-state`) gespeichert, damit sie bei einem späteren Besuch wieder verwendet werden kann. Das Widget übermittelt diese Einstellungen nicht an den Anbieter des Widgets. Das Widget selbst verwendet dafür kein Tracking und keine Analyse. Die Speicherung bleibt bestehen, bis Sie die Website-Daten in Ihrem Browser löschen. Mit „Alles zurücksetzen“ werden die Einstellungen auf Standardwerte zurückgesetzt; Sprache und einfache Ansicht bleiben dabei erhalten.

**Hinweis für die betreibende Stelle:** Diese Kurzfassung setzt voraus, dass die eingesetzte Widget-Variante keine externen Schriftdateien nachlädt. Bei der Standardvariante können optionale Schriftarten bei Auswahl externe Anfragen auslösen. Für eine rein lokale Einbindung verwenden Sie eine passende selbst gehostete bzw. eingebettete Font-Variante und prüfen Sie die tatsächlichen Netzwerkaufrufe der veröffentlichten Konfiguration. Der Text beschreibt nicht Tracking oder Speicherzugriffe anderer Website-Dienste.

## Variante B: Tourismusportal (osnabruecker-land.de)

### Darstellungseinstellungen des Accessibility Widgets

Das Accessibility Widget ermöglicht Ihnen, die Darstellung und bestimmte Lesehilfen dieser Website anzupassen. Die von Ihnen gewählten Einstellungen werden in Ihrem Browser im lokalen Speicher der Website (`localStorage`, Schlüssel `a11y-widget-state`) gespeichert und bei späteren Besuchen wieder eingelesen. Das Widget übermittelt diese Einstellungen nicht an den Widget-Anbieter und verwendet selbst kein Tracking und keine Analyse. Die Speicherung hat keine vom Widget gesetzte Ablaufzeit; sie bleibt erhalten, bis Sie die Website-Daten in Ihrem Browser löschen. „Alles zurücksetzen“ setzt die Einstellungen zurück und speichert den zurückgesetzten Zustand erneut; die gewählte Sprache und die einfache Ansicht bleiben erhalten.

Ob und wie diese Speicherung im Consent-Management berücksichtigt werden muss, wird vom Betreiber anhand des konkreten Zwecks, der technischen Einbindung und der geltenden Anforderungen festgelegt. Die lokale Speicherung ist `localStorage` und kein Cookie; daraus folgt allein noch keine abschließende Einordnung für das Consent-Management. Bitte stimmen Sie die Einordnung und gegebenenfalls erforderliche Blockierung vor einer Einwilligung mit dem bzw. der Datenschutzbeauftragten ab und konfigurieren Sie Cookiebot entsprechend der dokumentierten Entscheidung. Prüfen Sie außerdem, ob die eingesetzte Widget-Variante bei Auswahl optionaler Schriftarten externe Font-Anfragen auslöst; selbst gehostete oder eingebettete Schriftvarianten vermeiden diese separaten Anfragen.

**Prüfpunkte für Datenschutzbeauftragte / Betreiber:**

- Welcher Zweck und welche Rechtsgrundlage werden für das Speichern der Darstellungseinstellungen angesetzt?
- Muss das Script bzw. der lokale Speichervorgang nach der eigenen Bewertung vor einer Einwilligung blockiert werden, und wie wird das in Cookiebot technisch umgesetzt?
- Sind die Texte mit den tatsächlich eingesetzten Fonts, Hosting- und Drittanbieter-Diensten sowie der übrigen Datenschutzerklärung konsistent?
- Ist die Auswahl „Alles zurücksetzen“ ausreichend beschrieben, wenn sie den gespeicherten Zustand auf Standardwerte setzt, statt den Storage-Eintrag zu löschen?
