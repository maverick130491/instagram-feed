# Instagram-Feed-Widget für den IONOS Baukasten

Das Prinzip: In IONOS steht nur ein kleiner, fester Code (`embed.html`).
Das eigentliche Widget (`docs/widget.js`), die Einstellungen (`docs/config.json`) und die
Beiträge (`docs/feed.json`) liegen kostenlos auf GitHub Pages.
**Änderungen machst du nur noch in `config.json` auf GitHub – nie wieder in IONOS.**

## Voraussetzungen
- Instagram-Konto als **Business- oder Creator-Konto** (Instagram-App: Einstellungen → Kontotyp).
- Eine Meta-App mit dem Produkt **„Instagram API with Instagram Login“** (developers.facebook.com).
  Dein Instagram-Konto als Tester hinzufügen und einen **Access Token** erzeugen
  (nur `instagram_business_basic` – keine weiteren Berechtigungen).

## Einmalige Einrichtung
1. Auf GitHub ein **öffentliches** Repo `instagram-feed` anlegen und alle Dateien dieses Ordners hochladen
   (inkl. `.github/workflows/update-feed.yml` und `.gitignore`).
2. Repo → Settings → Secrets and variables → Actions:
   - `IG_TOKEN` = dein Instagram-Token
   - `GH_PAT` = GitHub Fine-grained Token, nur für dieses Repo, Berechtigung **Secrets: Read and write**
     (damit der Instagram-Token automatisch verlängert werden kann).
3. Repo → Actions → „Instagram-Feed aktualisieren“ → **Run workflow**. Danach existiert `docs/feed.json`.
4. Repo → Settings → Pages → Source: Branch `main`, Ordner `/docs`.
5. In `embed.html` `DEINNAME` durch deinen GitHub-Namen ersetzen.
6. IONOS: Seite bearbeiten → Element **HTML** / „Code einbetten“ → Inhalt von `embed.html` einfügen → veröffentlichen.
   In der **Vorschau bzw. live** prüfen (im Editor laufen Skripte oft nicht).

Zum Testen ohne Token: in `config.json` `"demo": true` setzen → Demo-Kacheln.

## Einstellungen ändern
GitHub → Repo → `docs/config.json` → Stift-Symbol → ändern → „Commit changes“.
Nach **ca. 10 Minuten** ist die Änderung auf der Website sichtbar (Caching von GitHub und Browser).

| Einstellung | Bedeutung |
|---|---|
| `demo` | `true` = Demo-Kacheln statt echtem Feed |
| `layout` | `"grid"` oder `"slider"` |
| `columns` / `columnsMobile` | Spalten Desktop / Handy |
| `initialCount` / `loadMoreCount` | Beiträge anfangs / pro „Mehr laden“ |
| `gap` / `radius` | Abstand / Eckenradius in px |
| `accent` | Farbe für Button & Links, z. B. `"#e1306c"` |
| `showHeader` / `showCounts` | Profilkopf / Likes beim Hover |
| `includeHashtags` | nur Beiträge mit diesen Hashtags, z. B. `["angebot", "team"]` |
| `includeMode` | `"any"` = einer reicht, `"all"` = alle nötig |
| `excludeHashtags` | Beiträge mit diesen Hashtags ausblenden |
| `followText` / `loadMoreText` | Button-Texte |
| `feedFile` | welches Konto: `"feed.json"` (Standard) oder z. B. `"feed-shop.json"` |

**Achtung JSON:** Texte in `"Anführungszeichen"`, Komma zwischen Einträgen, aber kein Komma nach dem letzten.
Ist die Datei kaputt, nutzt das Widget Standardwerte statt auszufallen.

### Hashtag-Filter – Grenzen
- Es zählen nur Hashtags **im Bildtext**, nicht im ersten Kommentar.
- Gefiltert wird unter den **letzten 100 Beiträgen**.
- Ausschließen geht vor Einschließen.

## Feed-Aktualisierung
Die GitHub Action holt alle 4 Stunden neue Beiträge und verlängert dabei den Token automatisch.
Sofort aktualisieren: Actions → „Instagram-Feed aktualisieren“ → Run workflow.

## Mehrere Widgets – alles im selben Repo
**Gleiches Konto, andere Einstellungen** (z. B. Startseite alles, Angebotsseite nur #angebot):
1. Auf GitHub in `docs/` eine Kopie von `config.json` anlegen, z. B. `config-angebote.json`, und anpassen.
2. In IONOS den Code aus `embed.html` nochmal einfügen und `data-config="config-angebote.json"` setzen.

**Weiteres Instagram-Konto:**
1. Repo → Settings → Secrets → neues Secret `IG_TOKEN_SHOP` (Name nach `IG_TOKEN_` frei wählbar, nur A–Z, 0–9, _).
2. Workflow einmal manuell starten → es entsteht `docs/feed-shop.json`.
3. In der passenden config-Datei `"feedFile": "feed-shop.json"` eintragen.

Mehrere Widgets auf derselben Seite funktionieren auch.
