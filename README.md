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

## Deployment

Die GitHub Action `.github/workflows/deploy.yml` läuft bei jedem Push auf `main`, am 1. jedes Monats und manuell über „Run workflow“. Sie prüft `resume.json`, baut Website und PDF, kontrolliert den PDF-Text und lädt `dist/` per rsync auf den Webspace. `.htaccess` und `.htpasswd` auf dem Server bleiben dabei unangetastet.

Benötigte Einstellungen unter *Settings → Secrets and variables → Actions*:

| Typ | Name | Inhalt |
| --- | --- | --- |
| Secret | `SSH_HOST` | SSH-Server des Hosters |
| Secret | `SSH_USER` | SSH-Benutzer |
| Secret | `SSH_PRIVATE_KEY` | Privater Deploy-Schlüssel (OpenSSH-Format) |
| Secret | `SSH_KNOWN_HOSTS` | Fingerabdruck des Servers aus `known_hosts` |
| Variable | `DEPLOY_PATH` | Zielverzeichnis auf dem Server |

**Wenn das Deployment mit „Permission denied (publickey)“ scheitert:** Der Hoster sichert das SSH-Home-Verzeichnis nicht, nach einem Serverumzug kann `authorized_keys` fehlen. Dann den öffentlichen Schlüssel erneut übertragen (PowerShell):

```powershell
type $HOME\.ssh\all-inkl_deploy.pub | ssh BENUTZER@SERVER "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

Ändert sich dabei der Fingerabdruck des Servers, auch `SSH_KNOWN_HOSTS` aktualisieren.

## Status

Im Aufbau.
