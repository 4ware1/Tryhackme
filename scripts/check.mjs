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
  if (!machine.html.includes('<h1>')) throw new Error(`Falta título en ${machine.slug}`);
  if (/<script\b/i.test(machine.html)) throw new Error(`HTML inseguro en ${machine.slug}`);
  for (const match of machine.html.matchAll(/src="(assets\/writeups\/[^\"]+)"/g)) {
    const localAsset = path.join(dist, decodeURIComponent(match[1]));
    if (!fs.existsSync(localAsset)) throw new Error(`Falta imagen: ${localAsset}`);
  }
}

for (const file of ['index.html', 'style.css', 'app.js', 'favicon.svg']) {
  if (!fs.existsSync(path.join(dist, file))) throw new Error(`Falta ${file} en dist`);
}
console.log(`Verificados ${data.total} writeups y sus imágenes locales.`);
