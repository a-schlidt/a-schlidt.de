# a-schlidt.de

Persönliche CV-Website von Andreas Schlidt, statisch generiert aus einer [JSON-Resume](https://jsonresume.org/)-Datei.

## Idee

- **Eine Datenquelle:** Alle Inhalte stehen in `resume.json`. Website und PDF werden daraus erzeugt.
- **Statisch und datensparsam:** Keine externen Dienste, kein Tracking, keine Cookies. Schriften und Medien werden selbst gehostet.
- **ATS-taugliches PDF:** Neben der Website entsteht ein einspaltiges PDF mit auslesbarem Text.
- **Automatisches Deployment:** Prüfung, Build und Upload laufen über GitHub Actions.

## Struktur

| Pfad | Inhalt |
| --- | --- |
| `resume.json` | Lebenslaufdaten nach dem JSON-Resume-Schema |
| `src/` | Layout: HTML-Vorlage, CSS, Schriften |
| `static/` | Statische Dateien wie Datenschutzseite und Favicon |
| `scripts/` | Build-Skripte für HTML und PDF |
| `.github/workflows/` | GitHub Actions |
| `dist/` | Build-Ergebnis (nicht eingecheckt) |

## Lokale Entwicklung

Voraussetzung: Node.js 22 oder neuer.

```bash
npm install
npm run validate   # resume.json gegen das Schema prüfen
npm run build      # Website und PDF in dist/ erzeugen
```

Danach `dist/index.html` direkt im Browser öffnen. Das PDF entsteht über Puppeteer (Headless-Chrome); `npm install` lädt dafür beim ersten Mal ein passendes Chrome herunter.

## Status

Im Aufbau.
