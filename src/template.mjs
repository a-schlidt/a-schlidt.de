// HTML-Vorlagen für die Website. Bewusst ohne Abhängigkeiten:
// reine Template-Strings, damit der Build schlank und nachvollziehbar bleibt.

const esc = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// "2022-01" -> "01/2022"
const formatDate = (date) => {
  if (!date) return '';
  const [year, month] = date.split('-');
  return month ? `${month}/${year}` : year;
};

const period = (start, end) =>
  `${formatDate(start)} – ${end ? formatDate(end) : 'heute'}`;

// Neutrale, selbst gezeichnete Symbole je Art der Station (Strichgrafik, Farbe über CSS)
const ICON_PATHS = {
  work: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
  edu: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5"/><path d="M22 9v5"/>',
  vol: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17" cy="9" r="2.8"/><path d="M16.5 14.2c3 .2 5 2.3 5 5.3"/>',
  break: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6"/><path d="M14 9v6"/>',
  project: '<path d="M8 8l-4 4 4 4"/><path d="M16 8l4 4-4 4"/><path d="M13.5 5l-3 14"/>',
};
const icon = (key) =>
  ICON_PATHS[key]
    ? `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICON_PATHS[key]}</svg>`
    : '';

// Auszeiten stehen als normale work-Einträge mit dem eigenen Feld "type": "break"
// (offiziell empfohlen: work-Eintrag als "Career Break"; type ist eine erlaubte Erweiterung)
const isBreak = (w) => w.type === 'career-break' || w.type === 'break';

// Zivildienst im Bereich volunteer: Kennzeichnung im offiziellen Erweiterungsfeld custom
const isCivilService = (v) => v.custom?.cv?.kind === 'civil-service' || v.type === 'civilService';

// Ort: im Schema als Text oder als Objekt mit city/region erlaubt
const loc = (x) => (!x ? '' : typeof x === 'string' ? x : [x.city, x.region].filter(Boolean).join(', '));
const withLoc = (name, location) => [name, loc(location)].filter(Boolean).join(', ');

// Überschrift für den Bereich volunteer (Ehrenamt und Zivildienst)
const ENGAGEMENT_TITLE = 'Gesellschaftliches Engagement';

// Titel einer Ausbildung, bei laufenden Einträgen mit voraussichtlichem Abschluss
const eduTitle = (e) =>
  e._expectedEndDate && !e.endDate
    ? `${e.studyType} (voraussichtlicher Abschluss ${formatDate(e._expectedEndDate)})`
    : e.studyType;

// Hinweis „Aktuell“ bzw. „Verfügbar ab“ für Kopf und Steckbrief.
// Laufend = Ausbildung oder Stelle ohne Enddatum (Auszeiten ausgenommen).
const currentStatus = (resume) => {
  const running = [
    ...(resume.education || []).map((e, i) => ({ e, id: `edu-${i}`, label: e._currentLabel || [e.studyType, e.area].filter(Boolean).join(' '), until: e._expectedEndDate })),
    ...(resume.work || []).map((w, i) => ({ e: w, id: `work-${i}`, label: w._currentLabel || [w.position, w.name].filter(Boolean).join(' bei '), until: w._expectedEndDate })),
  ].filter((x) => !x.e.endDate && !isBreak(x.e));
  if (running.length) {
    const r = running[0];
    return `<p class="facts-current"><strong>Aktuell:</strong> <a href="#${r.id}">${esc(r.label)}</a>${r.until ? ` (bis ${formatDate(r.until)})` : ''}</p>`;
  }
  const from = resume.basics?._availableFrom;
  if (!from) return '';
  const today = new Date().toISOString().slice(0, 7);
  return `<p class="facts-current"><strong>${from <= today ? 'Ab sofort verfügbar' : `Verfügbar ab ${formatDate(from)}`}</strong></p>`;
};

const list = (items = []) =>
  items.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '';

// Aufklappbare Liste mit nativem <details>: funktioniert ohne JavaScript
// und bleibt für Screenreader und Suchmaschinen vollständig lesbar.
const collapsible = (items = [], label = 'Tätigkeiten', mobileOnly = false) =>
  items.length
    ? `<details class="more${mobileOnly ? ' mobile-only' : ''}"${mobileOnly ? ' open' : ''}>
        <summary>${esc(label)} <span class="count">(${items.length})</span></summary>
        ${list(items)}
      </details>`
    : '';

const page = ({ title, description, body, basics, built }) => `<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="notice" role="status">Diese Website befindet sich noch im Aufbau.</div>
  ${body}
  <footer class="site-footer">
    <span>© ${esc(basics.name)}</span>
    <span>Stand: ${esc(built)}</span>
    <a href="index.html">Lebenslauf</a>
    <a href="datenschutz.html">Datenschutz</a>
  </footer>
  <script>
    // Beim Drucken alle eingeklappten Tätigkeiten aufklappen
    // Inhalte der Ausbildung: am PC standardmäßig offen, auf dem Smartphone eingeklappt
    if (matchMedia('(max-width: 760px)').matches) {
      document.querySelectorAll('details.mobile-only').forEach((d) => (d.open = false));
    }
    // Umschalter zwischen Bereichen und Zeitleiste (ohne JavaScript bleibt die Bereichsansicht)
    const sw = document.querySelector('.view-switch');
    if (sw) {
      sw.hidden = false;
      sw.addEventListener('click', (ev) => {
        const btn = ev.target.closest('button[data-view]');
        if (!btn) return;
        const timeline = btn.dataset.view === 'timeline';
        document.getElementById('view-areas').hidden = timeline;
        document.getElementById('view-timeline').hidden = !timeline;
        sw.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    }
    // Kompakten Kopf einblenden, sobald der Name aus dem sichtbaren Bereich scrollt
    const name = document.querySelector('.masthead h1');
    if (name && 'IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        document.documentElement.classList.toggle('scrolled', !e.isIntersecting && e.boundingClientRect.top < 0);
      }).observe(name);
    }
    // Navigation in der mitlaufenden Leiste: aktiven Abschnitt markieren
    const navLinks = [...document.querySelectorAll('.sticky-nav a')];
    if (navLinks.length && 'IntersectionObserver' in window) {
      const setActive = (id) => navLinks.forEach((a) => a.classList.toggle('active', a.hash === '#' + id));
      const seen = new Map();
      let lockUntil = 0;
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        if (Date.now() < lockUntil) return;
        const first = navLinks.map((a) => a.hash.slice(1)).find((id) => seen.get(id));
        if (first) setActive(first);
      }, { rootMargin: '-110px 0px -55% 0px' });
      // Nach einem Klick den gewählten Punkt markiert lassen, auch wenn am Desktop
      // Seitenleiste und Hauptbereich gleichzeitig sichtbar sind
      navLinks.forEach((a) => a.addEventListener('click', () => { lockUntil = Date.now() + 1200; setActive(a.hash.slice(1)); }));
      navLinks.forEach((a) => { const t = document.querySelector(a.hash); if (t) io.observe(t); });
      // Liegt das Ziel in der gerade ausgeblendeten Ansicht, zur Zeitleiste springen
      navLinks.forEach((a) => a.addEventListener('click', (ev) => {
        const t = document.querySelector(a.hash);
        if (t && !t.offsetParent) { ev.preventDefault(); document.getElementById('view-timeline').scrollIntoView(); }
      }));
    }
    const pt = document.querySelector('.profile-text'), mb = document.querySelector('.more-btn');
    if (pt && mb && matchMedia('(max-width: 760px)').matches) {
      pt.classList.add('clamped'); mb.hidden = false;
      mb.addEventListener('click', () => { const c = pt.classList.toggle('clamped'); mb.textContent = c ? 'Mehr lesen' : 'Weniger'; });
    }
    requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));
    addEventListener('beforeprint', () => {
      document.querySelectorAll('details.more').forEach((d) => (d.open = true));
    });
  </script>
</body>
</html>
`;

export function renderResume(resume, built) {
  const { basics, work = [], education = [], volunteer = [], skills = [], languages = [], certificates = [], _additional: additional = [] } = resume;
  const location = [basics.location?.city, basics.location?.region].filter(Boolean).join(', ');

  const profiles = (basics.profiles || [])
    .map((p) => `<li><a href="${esc(p.url)}" rel="noopener">${esc(p.network)}</a></li>`)
    .join('');

  const sidebar = `
    <aside class="sidebar">
      <section id="kontakt">
        <h2>Kontakt</h2>
        <ul class="plain">
          ${location ? `<li>${esc(location)}</li>` : ''}
          ${basics.email ? `<li><a href="mailto:${esc(basics.email)}">${esc(basics.email)}</a></li>` : ''}
          ${profiles}
        </ul>
      </section>
      <section id="kenntnisse">
        <h2>Kenntnisse</h2>
        ${skills
          .map(
            (s) => `<div class="skill">
              <h3>${esc(s.name)}</h3>
              <ul class="chips">${(s.keywords || []).map((k) => `<li>${esc(k)}</li>`).join('')}</ul>
            </div>`
          )
          .join('')}
      </section>
      ${languages.length ? `<section>
        <h2>Sprachen</h2>
        <ul class="plain">
          ${languages.map((l) => `<li><strong>${esc(l.language)}</strong> – ${esc(l.fluency)}</li>`).join('')}
        </ul>
      </section>` : ''}
      ${certificates.length ? `<section>
        <h2>Zertifikate</h2>
        <ul class="plain">
          ${certificates.map((c) => `<li>${esc(c.name)}${c.issuer ? ` <span class="muted">(${esc(c.issuer)})</span>` : ''}</li>`).join('')}
        </ul>
      </section>` : ''}
      ${additional.length ? `<section>
        <h2>Weitere Angaben</h2>
        <ul class="plain">
          ${additional.map((a) => `<li><strong>${esc(a.label)}:</strong> ${esc(a.value)}</li>`).join('')}
        </ul>
      </section>` : ''}
    </aside>`;

  const workHtml = work
    .map(
      (w, i) => `<article class="entry${isBreak(w) ? ' entry-break' : ''}" id="work-${i}">
        <div class="entry-head">
          <h3>${icon(isBreak(w) ? 'break' : 'work')}<span>${esc(w.position)}</span></h3>
          <span class="period">${period(w.startDate, w.endDate)}</span>
        </div>
        ${w.name ? `<p class="org">${esc(withLoc(w.name, w.location))}</p>` : ''}
        ${w.summary ? `<p>${esc(w.summary)}</p>` : ''}
        ${collapsible(w.highlights)}
      </article>`
    )
    .join('');

  // Projekte (offizieller Bereich "projects" im JSON-Resume-Schema), nur auf der Website
  const projects = resume.projects || [];
  const projectsHtml = projects
    .map(
      (pr, i) => `<article class="entry entry-project" id="project-${i}">
        <div class="entry-head">
          <h3>${icon('project')}<span>${esc(pr.name)}</span></h3>
          <span class="period">${pr.endDate && pr.endDate === pr.startDate ? formatDate(pr.startDate) : period(pr.startDate, pr.endDate)}</span>
        </div>
        ${pr.entity ? `<p class="org">${esc(pr.entity)}</p>` : ''}
        ${pr.description ? `<p>${esc(pr.description)}</p>` : ''}
        ${(pr.keywords || []).length ? `<ul class="chips chips-light">${pr.keywords.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}
        ${collapsible(pr.highlights, 'Details')}
        ${pr.url ? `<p class="project-link"><a href="${esc(pr.url)}" rel="noopener">${/\/pull\/\d+/.test(pr.url) ? 'Pull Request auf GitHub ansehen' : 'Code auf GitHub ansehen'}</a></p>` : ''}
      </article>`
    )
    .join('');

  const educationHtml = education
    .map(
      (e, i) => `<article class="entry" id="edu-${i}">
        <div class="entry-head">
          <h3>${icon('edu')}<span>${esc(eduTitle(e))}</span></h3>
          <span class="period">${period(e.startDate, e.endDate)}</span>
        </div>
        <p class="org">${esc(e.area)}</p>
        <p class="muted">${esc(withLoc(e.institution, e.location))}</p>
        ${collapsible(e.courses, 'Inhalte', true)}
      </article>`
    )
    .join('');

  const volunteerHtml = volunteer
    .map(
      (v) => `<article class="entry">
        <div class="entry-head">
          <h3>${icon('vol')}<span>${esc(v.position)}</span></h3>
          <span class="period">${period(v.startDate, v.endDate)}</span>
        </div>
        <p class="org">${esc(withLoc(v.organization, v.location))}</p>
        ${v.summary ? `<p>${esc(v.summary)}</p>` : ''}
        ${collapsible(v.highlights)}
      </article>`
    )
    .join('');

  // Zeitleiste: alle Stationen chronologisch (neueste zuerst), Ehrenamt als parallele Spur
  const timelineItems = [
    ...work.map((w) =>
      isBreak(w)
        ? { type: 'Auszeit', key: 'break', title: w.position, org: w.summary, start: w.startDate, end: w.endDate }
        : { type: 'Beruf', key: 'work', title: w.position, org: withLoc(w.name, w.location), start: w.startDate, end: w.endDate }
    ),
    ...education.map((e) => ({ type: 'Ausbildung', key: 'edu', title: eduTitle(e), org: [e.area, withLoc(e.institution, e.location)].filter(Boolean).join(' · '), start: e.startDate, end: e.endDate })),
    ...volunteer.map((v) =>
      isCivilService(v)
        ? { type: 'Zivildienst', key: 'vol', title: v.position, org: withLoc(v.organization, v.location), start: v.startDate, end: v.endDate }
        : { type: 'Ehrenamt', key: 'vol', title: v.position, org: withLoc(v.organization, v.location), start: v.startDate, end: v.endDate, parallel: true }
    ),
  ].sort((a, b) => b.start.localeCompare(a.start));

  const timelineHtml = `<ol class="timeline">
    ${timelineItems
      .map(
        (i) => `<li class="tl-item tl-${i.key}${i.parallel ? ' tl-parallel' : ''}">
          <div class="entry-head">
            <h3>${esc(i.title)}</h3>
            <span class="period">${period(i.start, i.end)}</span>
          </div>
          <p class="tl-meta"><span class="tl-badge">${icon(i.key)}${esc(i.type)}${i.parallel ? ' · parallel' : ''}</span></p>
          ${i.org ? `<p class="tl-org">${esc(i.org)}</p>` : ''}
        </li>`
      )
      .join('')}
  </ol>`;

  // Kompakter Kopf, der beim Scrollen oben stehen bleibt. Doppelt den Kopf nur optisch,
  // daher für Screenreader und Tastatur ausgeblendet.
  const stickyBar = `
  <div class="sticky-bar" aria-hidden="true">
    <div class="sticky-inner">
      ${basics.image ? `<img src="${esc(basics.image)}" alt="" width="40" height="40">` : ''}
      <div class="sticky-text">
        <strong>${esc(basics.name)}</strong>
        <span>${esc(basics.label)}</span>
      </div>
      <nav class="sticky-nav">
        <a href="#profil" tabindex="-1">Profil</a>
        <a href="#erfahrung" tabindex="-1">Erfahrung</a>
        <a href="#projekte" tabindex="-1">Projekte</a>
        <a href="#ausbildung" tabindex="-1">Ausbildung</a>
        <a href="#kontakt" tabindex="-1">Kontakt</a>
        <a href="#kenntnisse" tabindex="-1">Kenntnisse</a>
      </nav>
      <a class="sticky-pdf" href="${PDF_FILENAME}" download tabindex="-1">PDF</a>
    </div>
  </div>`;

  // Berufsjahre aus den Stationen als Softwareentwickler
  const months = (a, b) => { const [y1, m1] = a.split('-').map(Number); const [y2, m2] = b.split('-').map(Number); return (y2 - y1) * 12 + (m2 - m1) + 1; };
  const today = new Date().toISOString().slice(0, 7);
  const years = Math.floor(work.filter((w) => /software/i.test(w.position)).reduce((n, w) => n + months(w.startDate, w.endDate || today), 0) / 12);
  // Schlagworte für den Steckbrief: in resume.json unter _keySkills pflegbar
  const topSkills = resume._keySkills || [];
  const status = currentStatus(resume);

  const body = `${stickyBar}
  <div class="layout">
    <header class="masthead">
      <div class="masthead-text">
        <h1>${esc(basics.name)}</h1>
        <p class="label">${esc(basics.label)}</p>
        <a class="pdf-link" href="${PDF_FILENAME}" download>Lebenslauf als PDF</a>
      </div>
      ${basics.image ? `<img class="photo" src="${esc(basics.image)}" alt="Foto von ${esc(basics.name)}" width="152" height="204">` : ''}
      <div class="masthead-facts">
        ${status}<p class="facts-years"><strong>${years}+ Jahre</strong> Java-Entwicklung</p>
        ${topSkills.length ? `<ul class="chips chips-light">${topSkills.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}
      </div>
    </header>
    <section class="facts" aria-label="Kurzprofil">
      <p class="facts-line">${esc(basics.location?.city || '')} · <a href="mailto:${esc(basics.email)}">${esc(basics.email)}</a></p>
      ${status}<p class="facts-years"><strong>${years}+ Jahre</strong> Java-Entwicklung</p>
      ${topSkills.length ? `<ul class="chips chips-light">${topSkills.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>` : ''}
    </section>
    ${sidebar}
    <main class="content">
      <section id="profil">
        <h2>Profil</h2>
        <p class="profile-text">${esc(basics.summary)}</p>
        <button type="button" class="more-btn" hidden>Mehr lesen</button>
      </section>
      <div class="view-switch" role="group" aria-label="Darstellung des Werdegangs" hidden>
        <button type="button" data-view="areas" aria-pressed="true">Bereiche</button>
        <button type="button" data-view="timeline" aria-pressed="false">Zeitleiste</button>
      </div>
      <div id="view-areas">
        <section id="erfahrung">
          <h2>Berufserfahrung</h2>
          ${workHtml}
        </section>
        ${projects.length ? `<section id="projekte">
          <h2>Projekte</h2>
          ${projectsHtml}
        </section>` : ''}
        <section id="ausbildung">
          <h2>Aus- und Weiterbildung</h2>
          ${educationHtml}
        </section>
        ${volunteer.length ? `<section id="engagement">
          <h2>${ENGAGEMENT_TITLE}</h2>
          ${volunteerHtml}
        </section>` : ''}
      </div>
      <section id="view-timeline" hidden>
        <h2>Werdegang</h2>
        ${timelineHtml}
      </section>
    </main>
  </div>`;

  return page({
    title: `${basics.name} – ${basics.label}`,
    description: `Lebenslauf von ${basics.name}, ${basics.label}`,
    body,
    basics,
    built,
  });
}

export function renderPrivacy(resume, built) {
  const { basics } = resume;
  const email = esc(basics.email);

  const body = `
  <main class="text-page">
    <h1>Datenschutzerklärung</h1>

    <h2>Verantwortlicher</h2>
    <p>${esc(basics.name)}<br>E-Mail: <a href="mailto:${email}">${email}</a></p>

    <h2>Grundsatz</h2>
    <p>Diese Website verwendet keine Cookies, kein Tracking, keine Analysewerkzeuge und bindet keine Inhalte externer Anbieter ein. Schriften, Bilder und sonstige Dateien werden ausschließlich vom eigenen Webspace ausgeliefert.</p>

    <h2>Hosting und Server-Logfiles</h2>
    <p>Die Website wird bei ALL-INKL.COM – Neue Medien Münnich, Hauptstraße 68, 02742 Friedersdorf, gehostet. Mit dem Anbieter besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO.</p>
    <p>Beim Aufruf der Website verarbeitet der Webserver technisch notwendig Ihre IP-Adresse, um die Seite ausliefern zu können. In den Server-Logfiles wird die IP-Adresse vollständig anonymisiert gespeichert. Erfasst werden außerdem Datum und Uhrzeit des Abrufs, die abgerufene Datei, der HTTP-Statuscode sowie Browser- und Betriebssysteminformationen. Die Logfiles werden nach 7 Tagen automatisch gelöscht. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; das berechtigte Interesse liegt im sicheren und fehlerfreien Betrieb der Website.</p>

    <h2>Kontakt per E-Mail</h2>
    <p>Wenn Sie mir eine E-Mail schreiben, verarbeite ich Ihre Angaben ausschließlich zur Bearbeitung Ihrer Anfrage. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, sofern Ihre Anfrage auf eine Anstellung oder Zusammenarbeit abzielt, ansonsten Art. 6 Abs. 1 lit. f DSGVO. Die E-Mails werden gelöscht, sobald sie für den Zweck nicht mehr erforderlich sind und keine gesetzlichen Aufbewahrungspflichten entgegenstehen.</p>

    <h2>Ihre Rechte</h2>
    <p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Einschränkung der Verarbeitung Ihrer Daten sowie auf Datenübertragbarkeit und auf Widerspruch gegen die Verarbeitung (Art. 15 bis 21 DSGVO). Wenden Sie sich dazu an die oben genannte E-Mail-Adresse.</p>
    <p>Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel bei der Landesbeauftragten für Datenschutz und Informationsfreiheit Nordrhein-Westfalen, Kavalleriestraße 2–4, 40213 Düsseldorf.</p>

    <p class="muted">Stand: ${esc(built)}</p>
  </main>`;

  return page({
    title: `Datenschutz – ${basics.name}`,
    description: 'Datenschutzerklärung',
    body,
    basics,
    built,
  });
}

// ---------------------------------------------------------------------------
// PDF-Vorlage: einspaltig, Standardüberschriften, reiner Text ohne Icons,
// keine Inhalte in Kopf- oder Fußzeilen. So lesen ATS-Systeme sie zuverlässig.
// ---------------------------------------------------------------------------

export const PDF_FILENAME = 'Lebenslauf_Andreas_Schlidt.pdf';

export function renderPdf(resume, built, photoDataUri = '') {
  const { basics, work = [], education = [], volunteer = [], skills = [], languages = [], certificates = [], _additional: additional = [] } = resume;

  // Kontakt in zwei Zeilen: Ort und E-Mail, darunter die Profile
  const joinLine = (items) => items.filter(Boolean).map(esc).join(' &nbsp;|&nbsp; ');
  const contact = [
    joinLine([basics.location?.city, basics.email]),
    joinLine((basics.profiles || []).map((p) => p.url.replace(/^https?:\/\/(www\.)?/, ''))),
  ]
    .filter(Boolean)
    .join('<br>');

  // Kurze Einträge bleiben am Stück. Lange Einträge dürfen über einen Seitenumbruch
  // laufen, der Kopf (Titel, Firma, Einleitung) bleibt aber immer zusammen und beim ersten Punkt.
  const entry = (title, dates, org, summary, items = []) => `
    <div class="entry${(items || []).length > 5 ? ' long' : ''}">
      <div class="keep">
        <div class="head"><strong>${esc(title)}</strong><span>${dates}</span></div>
        ${org ? `<div class="org">${org}</div>` : ''}
        ${summary ? `<p>${esc(summary)}</p>` : ''}
      </div>
      ${list(items)}
    </div>`;

  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>Lebenslauf ${esc(basics.name)}</title>
<style>
  @page { size: A4; margin: 15mm 17mm 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, "Liberation Sans", Helvetica, sans-serif; font-size: 10.5pt; line-height: 1.35; color: #1d2430; }
  h1 { font-size: 22pt; margin: 0; color: #1f3a68; }
  .label { font-size: 12pt; margin: 2pt 0 6pt; color: #2f5597; font-weight: bold; }
  .top { display: flex; justify-content: space-between; align-items: flex-end; gap: 12pt; padding-bottom: 8pt; border-bottom: 2pt solid #2f5597; }
  .contact { font-size: 9.5pt; }
  .photo { width: 26mm; height: auto; display: block; }
  h2 { font-size: 11.5pt; text-transform: uppercase; letter-spacing: 0.5pt; color: #2f5597; margin: 11pt 0 5pt; padding-bottom: 2pt; border-bottom: 0.75pt solid #c9d3e3; }
  p { margin: 2pt 0; }
  .entry { margin-bottom: 6pt; break-inside: avoid; }
  .entry.long { break-inside: auto; }
  .keep { break-inside: avoid; break-after: avoid; }
  li { break-inside: avoid; }
  .head { display: flex; justify-content: space-between; gap: 12pt; }
  .head span { white-space: nowrap; color: #5b6575; margin-left: auto; text-align: right; }
  .org { color: #1f3a68; }
  ul { margin: 3pt 0 0; padding-left: 14pt; }
  li { margin: 1pt 0; }
  .skills p { margin: 2pt 0; }
  h2 { break-after: avoid; }
  .block { break-inside: avoid; }
  .stand { margin-top: 10pt; font-size: 8.5pt; color: #5b6575; }
</style>
</head>
<body>
  <div class="top">
    <div>
      <h1>${esc(basics.name)}</h1>
      <div class="label">${esc(basics.label)}</div>
      <div class="contact">${contact}</div>
    </div>
    ${photoDataUri ? `<img class="photo" src="${photoDataUri}" alt="Foto">` : ''}
  </div>

  <h2>Profil</h2>
  <p>${esc(basics.summary)}</p>

  <h2>Berufserfahrung</h2>
  ${work
    .map((w) =>
      entry(w.position, period(w.startDate, w.endDate), w.name ? esc(withLoc(w.name, w.location)) : '', w.summary, w.highlights)
    )
    .join('')}

  <h2>Ausbildung und Weiterbildung</h2>
  ${education
    .map((e) =>
      entry(eduTitle(e), period(e.startDate, e.endDate), `${esc(e.area)}<br>${esc(withLoc(e.institution, e.location))}`, null, e.courses)
    )
    .join('')}

  ${volunteer.length ? `<h2>${ENGAGEMENT_TITLE}</h2>
  ${volunteer.map((v) => entry(v.position, period(v.startDate, v.endDate), esc(withLoc(v.organization, v.location)), v.summary, v.highlights)).join('')}` : ''}

  <h2>Kenntnisse</h2>
  <div class="skills">
    ${skills.map((s) => `<p><strong>${esc(s.name)}:</strong> ${(s.keywords || []).map(esc).join(', ')}</p>`).join('')}
  </div>

  ${languages.length ? `<div class="block"><h2>Sprachen</h2>
  <p>${languages.map((l) => `${esc(l.language)}: ${esc(l.fluency)}`).join(' &nbsp;|&nbsp; ')}</p></div>` : ''}

  ${certificates.length ? `<div class="block"><h2>Zertifikate</h2>
  <ul>${certificates.map((c) => `<li>${esc(c.name)}${c.issuer ? `, ${esc(c.issuer)}` : ''}</li>`).join('')}</ul></div>` : ''}

  ${additional.length ? `<div class="block"><h2>Weitere Angaben</h2>
  <p>${additional.map((a) => `${esc(a.label)}: ${esc(a.value)}`).join(' &nbsp;|&nbsp; ')}</p></div>` : ''}

  <p class="stand">Stand: ${esc(built)}</p>
</body>
</html>`;
}
