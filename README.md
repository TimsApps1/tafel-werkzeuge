# Tafel-Werkzeuge

Werkzeuge für die digitale Tafel: Lärmampel, Timer, Zufallsauswahl und Arbeitssignale.

## Aufbau

```
index.html          Startseite mit allen Werkzeugen
assets/style.css    gemeinsames Design
assets/glocke.jpg   Bild der Lärmampel (mit Gemini erzeugt)
assets/ruhe.js      ruhiger Hintergrund (Zellen, Moleküle, DNA) für Timer
laermampel/         Lärmampel (braucht das Mikrofon, also https)
timer/              Countdown-Timer
zufall/             Namen ziehen, Gruppen bilden
signale/            Stille, Flüstern, Partnerarbeit …
```

Reines HTML, CSS und JavaScript. Kein Build-Schritt, keine Datenbank, kein PHP.
Alle Links sind relativ, deshalb läuft die Seite in jedem Ordner auf jedem Server.

## Datenschutz

Es werden keine Daten an einen Server geschickt. Einstellungen und Namenslisten
bleiben im Browser des jeweiligen Geräts (localStorage). Keine Schülernamen in dieses
Repository schreiben.

## Umzug auf einen eigenen Server

1. Den ganzen Ordner (alles außer `.git`) per SFTP/SSH in den Web-Ordner des Servers kopieren,
   z. B. `rsync -av --exclude .git ./ benutzer@server:/pfad/zum/webordner/werkzeuge/`
2. Darauf achten, dass die Seite über **https** läuft, sonst gibt der Browser das Mikrofon nicht frei.
3. Fertig. Es muss nichts angepasst werden.

Die Datei `.nojekyll` braucht nur GitHub Pages; auf einem anderen Server schadet sie nicht.

## Auf dem iPad als App

Seite in Safari öffnen, Teilen-Knopf (Quadrat mit Pfeil) → „Zum Home-Bildschirm“. Dann erscheint die rote Glocke als Symbol „Tafel“.

## Neue Version veröffentlichen

Bei jeder Änderung die Versionsnummer an drei Stellen um 1 erhöhen: `version.json`, `const V` in `assets/update.js` und die Zeile „Stand … · Version …“ auf der Startseite und in der Lärmampel. Geöffnete Seiten zeigen dann oben „Neue Version verfügbar“ mit Knopf „Aktualisieren“.
