import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);

test('index.html : chaque id est unique', () => {
  const doublons = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(doublons, []);
});

test('app.js : chaque id utilisé existe dans index.html', () => {
  const utilises = [...app.matchAll(/\$\('([^']+)'\)/g)].map(m => m[1]);
  const ecrans = app.match(/const ecrans = \[([^\]]*)\]/)[1].match(/'([^']+)'/g).map(s => s.slice(1, -1));
  const manquants = [...utilises, ...ecrans].filter(id => !ids.includes(id));
  assert.deepEqual(manquants, []);
});
