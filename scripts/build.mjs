// Erzeugt die statische Website und das PDF in dist/ aus resume.json.
import { readFile, writeFile, rm, mkdir, cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import puppeteer from 'puppeteer';
import { renderResume, renderPrivacy, renderPdf, PDF_FILENAME } from '../src/template.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

const resume = JSON.parse(await readFile(join(root, 'resume.json'), 'utf8'));

// Stand-Datum im Format TT.MM.JJJJ (deutsche Zeit)
const built = new Date().toLocaleDateString('de-DE', {
  timeZone: 'Europe/Berlin',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

// Cache-Busting: Verweise auf Dateien bekommen einen Versions-Parameter aus ihrem Inhalt.
// So laden Browser nach einer Änderung sicher die neue Datei statt einer alten aus dem Cache.
const hashOf = (data) => createHash('sha256').update(data).digest('hex').slice(0, 10);
const versions = {
  'style.css': hashOf(await readFile(join(root, 'src', 'style.css'))),
  [PDF_FILENAME]: hashOf(JSON.stringify(resume) + built),
};
if (resume.basics.image) {
  versions[resume.basics.image] = hashOf(await readFile(join(root, 'static', resume.basics.image)));
}
const withVersions = (html) =>
  Object.entries(versions).reduce(
    (out, [file, v]) => out.replaceAll(`="${file}"`, `="${file}?v=${v}"`),
    html
  );

// Website
await writeFile(join(dist, 'index.html'), withVersions(renderResume(resume, built)));
await writeFile(join(dist, 'datenschutz.html'), withVersions(renderPrivacy(resume, built)));
await cp(join(root, 'src', 'style.css'), join(dist, 'style.css'));
await cp(join(root, 'static'), dist, {
  recursive: true,
  filter: (src) => !src.endsWith('.gitkeep'),
});

// PDF über Headless-Chrome. PUPPETEER_EXECUTABLE_PATH erlaubt ein vorhandenes Chrome.
const browser = await puppeteer.launch({
  args: process.env.CI ? ['--no-sandbox'] : [],
});
try {
  const page = await browser.newPage();
  // Foto als Data-URI einbetten, da die PDF-Vorlage ohne Basis-URL gerendert wird
  const photo = resume.basics.image
    ? `data:image/jpeg;base64,${(await readFile(join(root, 'static', resume.basics.image))).toString('base64')}`
    : '';
  await page.setContent(renderPdf(resume, built, photo), { waitUntil: 'load' });
  await page.pdf({
    path: join(dist, PDF_FILENAME),
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
  });
} finally {
  await browser.close();
}

console.log(`Build fertig: dist/ mit ${PDF_FILENAME} (Stand ${built})`);
