import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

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

  const directory = path.join(root, 'Machines', 'tryhackme', machine.slug);
  const source = path.join(directory, 'README.md');
  if (!fs.existsSync(source)) throw new Error(`Falta el writeup: ${source}`);
  const markdown = fs.readFileSync(source, 'utf8');
  const rendered = marked.parse(markdown, { gfm: true, breaks: false });

  const html = sanitizeHtml(rendered, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'details', 'summary'],
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'loading'],
      code: ['class']
    },
    allowedSchemes: ['https', 'http', 'mailto'],
    transformTags: {
      a: (_tag, attrs) => ({
        tagName: 'a',
        attribs: {
          ...attrs,
          target: '_blank',
          rel: 'noopener noreferrer'
        }
      }),
      img: (_tag, attrs) => {
        const src = attrs.src || '';
        if (/^https:\/\//i.test(src)) {
          return { tagName: 'img', attribs: { ...attrs, loading: 'lazy' } };
        }
        if (/^[a-z]+:/i.test(src) || src.startsWith('/') || src.startsWith('..')) {
          throw new Error(`Imagen no permitida en ${machine.slug}: ${src}`);
        }
        const filename = decodeURIComponent(src);
        const original = path.resolve(directory, filename);
        if (!original.startsWith(`${directory}${path.sep}`) || !fs.existsSync(original)) {
          throw new Error(`Imagen local ausente en ${machine.slug}: ${src}`);
        }
        const assetDirectory = path.join(output, 'assets', 'writeups', machine.slug);
        fs.mkdirSync(assetDirectory, { recursive: true });
        fs.copyFileSync(original, path.join(assetDirectory, path.basename(filename)));
        return {
          tagName: 'img',
          attribs: {
            ...attrs,
            src: `assets/writeups/${machine.slug}/${encodeURIComponent(path.basename(filename))}`,
            loading: 'lazy'
          }
        };
      }
    }
  });

  return {
    ...machine,
    html,
    searchText: `${machine.title} ${machine.summary} ${machine.tags.join(' ')} ${markdown}`.toLocaleLowerCase(),
    sourceUrl: `https://github.com/4ware1/Tryhackme/tree/main/Machines/tryhackme/${machine.slug}`
  };
});

const payload = { machines, total: machines.length };
fs.writeFileSync(path.join(output, 'data.js'), `window.PORTFOLIO_DATA = ${JSON.stringify(payload)};\n`);
console.log(`Sitio generado: ${machines.length} writeups en ${output}`);
