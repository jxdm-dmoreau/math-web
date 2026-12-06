import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatVersion } from '../src/version-affichage.js';

test('sha court et date du commit au format français', () => {
  assert.equal(
    formatVersion({ sha: 'b03b725', date: '2026-12-06T13:52:11+01:00' }),
    'b03b725 · 06/12/2026',
  );
});

test('la date est celle du commit, sans décalage de fuseau', () => {
  assert.equal(formatVersion({ sha: 'abc1234', date: '2026-12-31T23:59:00-05:00' }), 'abc1234 · 31/12/2026');
});

test('pas de version (en local) → "dev"', () => {
  assert.equal(formatVersion(null), 'dev');
  assert.equal(formatVersion({}), 'dev');
});
