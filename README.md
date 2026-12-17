# Steckbrief – Instagram-Feed-Widget

Selbst gebautes Instagram-Feed-Widget (Ersatz für Elfsight), Stand Dezember 2026.

## Überblick

| | |
|---|---|
| Repo | `github.com/maverick130491/instagram-feed` (öffentlich) |
| Auslieferung | GitHub Pages aus `/docs` → `https://maverick130491.github.io/instagram-feed/` |
| Einbau | HTML-Element im Website-Baukasten (IONOS), Code siehe unten. Kein iframe, das Widget wird direkt in die Seite gezeichnet. |
| Aktualisierung | GitHub Action `.github/workflows/update-feed.yml`, alle 4 Stunden (`17 */4 * * *`, UTC) und manuell über „Run workflow“ |
| Datenquelle | Instagram API mit Unified Login, Systemnutzer-Token (läuft nie ab), nur Berechtigung `instagram_basic`, Abruf über `graph.facebook.com/v24.0` |
| Beiträge | Die letzten 100 pro Konto |
| Datenschutz | Bilder werden beim Update heruntergeladen, verkleinert (WebP, 480 px / 1080 px) und unter `docs/media/<feed>/` über GitHub Pages ausgeliefert. Besucher haben **keinen Kontakt zu Instagram/Meta**, bis sie selbst auf einen Instagram-Link klicken. Videos werden nur als Vorschaubild mit Link gezeigt. Keine Speicherung im Browser (Local Storage). |

## Konten

| Konto | Secret | Feed-Datei | Config-Datei | Website | Meta-Business-Portfolio / App / Systemnutzer |
|---|---|---|---|---|---|
| @hochzeitsfahrtenbonn | `IG_TOKEN` | `docs/feed.json` | `docs/config.json` | hochzeitsfahrten-bonn.de | Hochzeitsfahrten Bonn / „website feed“ / `website-feed` |
| @kidney.garage | `IG_TOKEN_KIDNEY` | `docs/feed-kidney.json` | `docs/config-kidney.json` | kidney.garage-Website | JNE Design / „kidney-garage“ / `website-feed-kg` |

Zusätzliches gefiltertes Widget: `docs/config-kidney-e53.json` (Feed kidney.garage, nur `#bmwe53`, für eine Unterseite der kidney.garage-Website).

Instagram-Konto-ID kidney.garage: `17841437751320402` (nur nötig als Secret `IG_USER_ID_KIDNEY`, falls die automatische Erkennung einmal scheitert).

## Dateien

| Datei | Zweck | Wer ändert sie |
|---|---|---|
| `docs/widget.js` | Das Widget (Raster/Slider, Profilkopf, „Mehr laden“, Großansicht, Hashtag-Filter, Caching) | nur bei Updates |
| `docs/config*.json` | Einstellungen je Widget (Farben, Spalten, Filter, Texte) | jederzeit, im Browser auf GitHub |
| `docs/feed*.json` | Beiträge, automatisch erzeugt | niemand (Action) |
| `docs/media/` | Lokale Kopien der Bilder, automatisch erzeugt und aufgeräumt | niemand (Action) |
| `update-feed.mjs` | Holt Profil + Beiträge für jedes Secret `IG_TOKEN*`, erkennt die Token-Art selbst | nur bei Updates |
| `.github/workflows/update-feed.yml` | Zeitplan und Ablauf der Aktualisierung | selten |
| `embed.html` | Vorlage für den Einbau-Code | nie |

## Einbau-Code

```html
<div class="igw-root" data-src="https://maverick130491.github.io/instagram-feed/" data-config="config.json"></div>
<script>
(function () {
  var r = document.querySelector(".igw-root:not([data-igw-ready])"), s = document.createElement("script");
  s.src = r.getAttribute("data-src") + "widget.js?v=" + Math.floor(Date.now() / 6e5);
  s.async = true;
  document.body.appendChild(s);
})();
</script>
```
Für kidney.garage nur `data-config="config-kidney.json"`.

## Weiteres Konto hinzufügen

1. Instagram-Konto als Business-/Creator-Konto ins passende Business-Portfolio holen.
2. Dort Systemnutzer (Mitarbeiter) anlegen, App („App entwickeln“) und Instagram-Konto (nur „Inhalte“) zuweisen.
3. Token generieren: Ablauf „Nie“, nur `instagram_basic`.
4. GitHub-Secret `IG_TOKEN_NAME` anlegen → Workflow starten → `docs/feed-name.json` entsteht.
5. `docs/config-name.json` mit `"feedFile": "feed-name.json"` anlegen, Code mit `data-config="config-name.json"` einbauen.

## Bekannte Eigenheiten

- Änderungen an config/widget.js sind nach ca. 10 Minuten sichtbar (Caching von GitHub Pages).
- `widget.js` zeigt nur Bilder mit relativen Pfaden aus feed.json; absolute Adressen (z. B. Instagram-Server) werden absichtlich ignoriert.
- Die Action installiert `sharp` zur Bildverkleinerung; fehlt es, werden Originale gespeichert.
- `docs/.nojekyll` muss bleiben: Sonst veröffentlicht GitHub Pages keine Dateien, die mit `_` beginnen (z. B. `_profil_s.webp`), und das Profilbild fehlt.
- Hashtag-Filter sieht nur Hashtags im Bildtext, nicht im ersten Kommentar.
- `widget.js` setzt Breite und Button-Farben mit `!important` bzw. `max-width: calc(100vw - 24px)`, weil das IONOS-CSS sonst Button-Schrift und Mobil-Breite überschreibt.
- Meta bietet neuen Apps keinen „Instagram-Login“ mehr; das Business-Portfolio ist Pflicht. `update-feed.mjs` unterstützt beide Token-Arten.
- Der Schritt „Verlängerte Tokens zurückspeichern“ (Secret `GH_PAT`) wird nur für alte 60-Tage-Tokens gebraucht; derzeit ungenutzt.

## Offen

- Prüfen, ob GitHub den Zeitplan nach 60 Tagen pausiert (Actions → ggf. „Enable workflow“).
- [x] Datenschutzerklärungen beider Websites ergänzt (Dezember 2026): Hochzeitsfahrten Abschnitt 5 (GitHub Pages, Kundenbewertungen, Instagram-Feed), kidney.garage Abschnitt 5 (GitHub Pages, Instagram-Feed). Bei Änderungen am Widget (z. B. Videos direkt abspielen) dort mit anpassen.
- Falls nötig: Rechte der Systemnutzer auf das Minimum reduzieren (Instagram-Konto nur „Inhalte“, App nur „App entwickeln“).

## Sicherheit

Tokens stehen nur in den GitHub-Secrets – nie in config-Dateien, im Website-Code oder in Chats. Bei Verdacht: Meta Business-Einstellungen → Systemnutzer → „Tokens widerrufen“, neuen Token erzeugen, Secret ersetzen.
