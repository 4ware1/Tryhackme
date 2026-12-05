import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'Machines/catalog.json'), 'utf8'));
const generated = fs.readFileSync(path.join(dist, 'data.js'), 'utf8').trim();
const prefix = 'window.PORTFOLIO_DATA = ';
if (!generated.startsWith(prefix) || !generated.endsWith(';')) throw new Error('data.js inválido');
const data = JSON.parse(generated.slice(prefix.length, -1));
if (data.total !== catalog.length || data.machines.length !== catalog.length) throw new Error('Faltan writeups generados');
if (new Set(data.machines.map(({ slug }) => slug)).size !== catalog.length) throw new Error('Hay slugs repetidos');

for (const machine of data.machines) {
  const source = path.join(root, 'Machines', 'tryhackme', machine.slug, 'README.md');
  if (!fs.existsSync(source)) throw new Error(`No existe ${source}`);
  if (!machine.lesson?.trim()) throw new Error(`Falta la ficha de ${machine.slug}`);
  const allowed = new Set(['slug', 'title', 'platform', 'difficulty', 'language', 'summary', 'tags', 'lesson', 'searchText']);
  if (Object.keys(machine).some((key) => !allowed.has(key))) {
    throw new Error(`Datos inesperados en la ficha pública de ${machine.slug}`);
  }
}

for (const file of ['index.html', 'style.css', 'app.js', 'favicon.svg']) {
  if (!fs.existsSync(path.join(dist, file))) throw new Error(`Falta ${file} en dist`);
}
console.log(`Verificados ${data.total} fichas públicas y sus archivos de origen.`);
