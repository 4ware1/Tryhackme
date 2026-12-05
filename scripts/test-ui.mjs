import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const dom = new JSDOM(fs.readFileSync(path.join(dist, 'index.html'), 'utf8'), {
  url: 'http://localhost:8000/',
  runScripts: 'outside-only',
  pretendToBeVisual: true
});
const { window } = dom;
const { document } = window;
window.eval(fs.readFileSync(path.join(dist, 'data.js'), 'utf8'));
window.eval(fs.readFileSync(path.join(dist, 'app.js'), 'utf8'));
const nextRoute = () => new Promise((resolve) => setTimeout(resolve, 10));

assert.equal(document.querySelectorAll('#machine-list tr').length, 13);

const search = document.getElementById('machine-search');
search.value = 'clipbucket';
search.dispatchEvent(new window.Event('input', { bubbles: true }));
assert.equal(document.querySelectorAll('#machine-list tr').length, 1);
assert.match(document.querySelector('#machine-list tr').textContent, /vulnnet-v1/);

const difficulty = document.getElementById('difficulty-filter');
difficulty.value = 'Medium';
difficulty.dispatchEvent(new window.Event('change', { bubbles: true }));
assert.equal(document.getElementById('machine-table').hidden, true);
assert.equal(document.getElementById('empty-results').hidden, false);
document.querySelector('[data-clear-search]').click();
assert.equal(document.querySelectorAll('#machine-list tr').length, 13);

document.querySelector('[data-open="smol"]').click();
await nextRoute();
assert.match(document.getElementById('article').textContent, /Actualizar los plugins/);

document.getElementById('terminal-toggle').click();
assert.equal(document.getElementById('terminal-window').hidden, false);
const terminalInput = document.getElementById('terminal-input');
terminalInput.value = 'cat smol.md';
document.getElementById('terminal-form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
await nextRoute();
assert.match(document.getElementById('article').textContent, /Actualizar los plugins/);
assert.match(document.getElementById('terminal-output').textContent, /Abriendo smol.md/);

terminalInput.value = 'search lfi';
document.getElementById('terminal-form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
await nextRoute();
assert.ok(document.querySelectorAll('#machine-list tr').length >= 2);

document.querySelector('[data-location="hackthebox"]').click();
await nextRoute();
assert.match(document.getElementById('view').textContent, /Todavía no hay writeups/);

window.close();
console.log('Interfaz verificada: catálogo, búsqueda, lector, terminal y Hack The Box.');
