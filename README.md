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
| `resume.json` | Lebenslaufdaten nach dem JSON-Resume-Schema, plus eigene Felder (siehe unten) |
| `src/template.mjs` | HTML-Vorlagen für Website, Datenschutzseite und PDF |
| `src/style.css` | Gestaltung der Website |
| `static/` | Dateien, die unverändert ausgeliefert werden: Foto (`foto.jpg`), Favicon |
| `scripts/build.mjs` | Build: erzeugt HTML und PDF, versieht Verweise mit Versionsparametern |
| `.github/workflows/` | GitHub Actions |
| `dist/` | Build-Ergebnis (nicht eingecheckt) |

## Daten pflegen

Alle Inhalte stehen in `resume.json`. Die Standardbereiche folgen dem [JSON-Resume-Schema](https://jsonresume.org/schema): `basics`, `work`, `volunteer`, `education`, `certificates`, `skills`, `languages`.

Bei `work` und `volunteer` erscheinen die `highlights` als Tätigkeiten, bei `education` die `courses` als Inhalte. Datumsangaben im Format `JJJJ-MM`; ohne `endDate` wird „heute“ angezeigt. Das Foto liegt unter `static/` und wird über `basics.image` eingebunden.

**Projekte** stehen im offiziellen Bereich `projects` (`name`, `entity`, `startDate`, `endDate`, `description`, `highlights`, `keywords`, `url`). Sie erscheinen nur auf der Website als eigene Rubrik nach der Berufserfahrung, nicht im PDF. Links auf einen Pull Request (`/pull/<Nummer>`) werden als „Pull Request auf GitHub ansehen“ beschriftet, andere als „Code auf GitHub ansehen“.

### Eigene Felder

Felder mit Unterstrich gehören nicht zum Schema. Die Prüfung mit `npm run validate` lässt sie zu, fremde Themes ignorieren sie. Sie werden nur von dieser Vorlage ausgewertet.

| Feld | Zweck | Wo sichtbar |
| --- | --- | --- |
| `_keySkills` | Liste der wichtigsten Schlagworte | Kopf (Desktop), Steckbrief (Smartphone) |
| `basics._availableFrom` | Verfügbar ab (`JJJJ-MM`) | Kopf/Steckbrief, sobald nichts mehr „aktuell“ läuft; ab dem Monat als „Ab sofort verfügbar“ |
| `_expectedEndDate` (in `education`/`work`) | Voraussichtliches Ende eines laufenden Eintrags | Zusatz „(voraussichtlicher Abschluss …)“ und „bis …“ in der Aktuell-Zeile |
| `_currentLabel` (in `education`/`work`) | Kurztext für die Aktuell-Zeile | Kopf/Steckbrief |
| `_additional` | Weitere Angaben mit `label` und `value`, z. B. Führerschein | Seitenleiste und PDF |
| `_certificatesInProgress` | Zertifikate in Vorbereitung, gleicher Aufbau wie `certificates` | Nirgends, nur als Merkposten |

**Auszeiten:** stehen als normale Einträge in `work`, mit `position` (z. B. „Berufliche Auszeit“), `startDate`, `endDate`, `summary` und `"type": "career-break"`, wie es das JSON-Resume-Schema empfiehlt (ohne `name`). Diese Vorlage stellt sie wie berufliche Stationen dar, nur mit Pausensymbol statt Koffer; fremde Themes zeigen sie ebenfalls als normale Station. Für die Berufsjahre zählen sie nicht.

**Zivildienst:** steht im Bereich `volunteer` und ist über das offizielle Erweiterungsfeld gekennzeichnet: `"custom": { "cv": { "kind": "civil-service" } }`. Website und PDF zeigen Ehrenamt und Zivildienst gemeinsam unter „Gesellschaftliches Engagement“; in der Zeitleiste erscheint der Zivildienst als eigene Station, das Ehrenamt als parallele Spur.

**Orte:** stehen in `location` (bei `work`, `volunteer` und `education`, als Text wie „Paderborn“) und werden hinter Arbeitgeber, Organisation bzw. Einrichtung angezeigt.

**Aktuell-Zeile:** Ein Eintrag in `education` oder `work` ohne `endDate` (Auszeiten ausgenommen) erscheint im Kopf als „Aktuell: …“ mit Link zur Karte. Ist der Eintrag abgeschlossen: `endDate` setzen und `_expectedEndDate` löschen. Danach zeigt der Kopf automatisch die Verfügbarkeit aus `basics._availableFrom`.

**Zertifikat bestanden:** Eintrag aus `_certificatesInProgress` nach `certificates` verschieben und möglichst `date` (`JJJJ-MM`) und `url` (Nachweis) ergänzen.

### Automatisch erzeugte Angaben

- **Stand-Datum** auf Website und im PDF: Datum des Builds.
- **Berufsjahre** („11+ Jahre Java-Entwicklung“): Summe der Stationen in `work`, deren Position „Software“ enthält.

## Website

- **Standardansicht nach Bereichen**, wahlweise als **Zeitleiste** (Umschalter über der Berufserfahrung). Ohne JavaScript bleibt die Ansicht nach Bereichen.
- **Mitlaufende Kopfleiste** mit Sprungnavigation, sobald der Name aus dem Bild scrollt.
- **Tätigkeiten** sind eingeklappt, **Ausbildungsinhalte** am PC offen und auf dem Smartphone eingeklappt.
- **Smartphone:** Steckbrief unter dem Kopf, Profiltext gekürzt mit „Mehr lesen“.
- Beim Drucken über den Browser wird alles aufgeklappt und ohne Navigation ausgegeben.
- **Schrift wie im PDF:** Liberation Sans. Der Browser nimmt zuerst eine installierte Liberation Sans oder die maßgleiche Arial; nur wenn beides fehlt (z. B. Android), lädt er die Dateien aus `static/fonts/` (WOFF2, unverändert konvertiert, SIL Open Font License 1.1, siehe `OFL.txt`).

## PDF

Das PDF ist bewusst einfach gehalten, damit Bewerbermanagement-Systeme (ATS) es zuverlässig auslesen: einspaltig, Standardüberschriften, keine Symbole, keine Inhalte in Kopf- oder Fußzeile. Alle Tätigkeiten sind ausgeschrieben. Als Kontakt stehen nur Ort, E-Mail und Profil-Links darin. Die GitHub Action prüft bei jedem Build, ob der Text auslesbar ist.

## Lokale Entwicklung

Voraussetzung: Node.js 22 oder neuer.

```bash
npm install
npm run validate   # resume.json gegen das Schema prüfen
npm run build      # Website und PDF in dist/ erzeugen
```

Danach `dist/index.html` direkt im Browser öffnen. Kleine Änderungen an `resume.json` gehen auch direkt im Browser auf GitHub; das Deployment startet dann automatisch. Das PDF entsteht über Puppeteer (Headless-Chrome); `npm install` lädt dafür beim ersten Mal ein passendes Chrome herunter.

## Deployment

Die GitHub Action `.github/workflows/deploy.yml` läuft bei jedem Push auf `main`, am 1. jedes Monats und manuell über „Run workflow“. Sie prüft `resume.json`, baut Website und PDF, kontrolliert den PDF-Text und lädt `dist/` per rsync auf den Webspace. `.htaccess` und `.htpasswd` auf dem Server bleiben dabei unangetastet.

**Hochladen per FTPS (bevorzugt):** Sind die FTP-Einstellungen vorhanden, lädt die Action per verschlüsseltem FTP (lftp, `mirror --reverse --delete`) hoch. Vorher prüft sie, ob im Zielordner fremde Unterordner liegen, und bricht dann ab, damit nie versehentlich andere Inhalte gelöscht werden. Der FTP-Benutzer sollte nur auf das Verzeichnis der Website zugreifen dürfen.

| Typ | Name | Inhalt |
| --- | --- | --- |
| Secret | `FTP_HOST` | FTP-Server, z. B. `w011f458.kasserver.com` |
| Secret | `FTP_USER` | Eigener FTP-Benutzer für das Deployment |
| Secret | `FTP_PASSWORD` | Passwort dieses Benutzers |
| Variable | `FTP_REMOTE_DIR` | Zielordner aus Sicht des FTP-Benutzers, meist `/` |

**Hochladen per SSH (Alternative):** wird nur verwendet, wenn FTPS nicht eingerichtet ist.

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
