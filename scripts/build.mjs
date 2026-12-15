// Erzeugt die statische Website in dist/ aus resume.json.
import { readFile, writeFile, rm, mkdir, cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderResume, renderPrivacy } from '../src/template.mjs';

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

await writeFile(join(dist, 'index.html'), renderResume(resume, built));
await writeFile(join(dist, 'datenschutz.html'), renderPrivacy(resume, built));
await cp(join(root, 'src', 'style.css'), join(dist, 'style.css'));
await cp(join(root, 'static'), dist, {
  recursive: true,
  filter: (src) => !src.endsWith('.gitkeep'),
});

console.log(`Build fertig: dist/ (Stand ${built})`);
