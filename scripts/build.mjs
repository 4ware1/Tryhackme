import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'Machines/catalog.json'), 'utf8'));
const seen = new Set();

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const file of ['index.html', 'style.css', 'app.js', 'favicon.svg']) {
  fs.copyFileSync(path.join(root, 'site', file), path.join(output, file));
}

const machines = catalog.map((machine) => {
  if (!/^[a-z0-9-]+$/.test(machine.slug) || seen.has(machine.slug)) {
    throw new Error(`Slug inválido o repetido: ${machine.slug}`);
  }
  seen.add(machine.slug);

  const { slug, title, platform, difficulty, language, summary, tags, lesson } = machine;
  if (!lesson?.trim()) throw new Error(`Falta el aprendizaje de ${slug}`);

  return {
    slug, title, platform, difficulty, language, summary, tags, lesson,
    searchText: [title, summary, ...tags, lesson].join(' ').toLocaleLowerCase()
  };
});

const payload = { machines, total: machines.length };
fs.writeFileSync(path.join(output, 'data.js'), `window.PORTFOLIO_DATA = ${JSON.stringify(payload)};\n`);
console.log(`Sitio generado: ${machines.length} fichas en ${output}`);
