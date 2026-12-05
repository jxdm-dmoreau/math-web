import { test } from 'node:test';
import assert from 'node:assert/strict';
import { objectifMs, niveau, MESSAGES, choisirMessage, formatTemps } from '../src/resultat.js';

test('objectif : 60 s pour 20, 30 s pour 10', () => {
  assert.equal(objectifMs(20), 60000);
  assert.equal(objectifMs(10), 30000);
});

test('niveaux aux bornes (20 calculs)', () => {
  assert.equal(niveau(60000, 20), 'victoire');
  assert.equal(niveau(60001, 20), 'presque');
  assert.equal(niveau(90000, 20), 'presque');
  assert.equal(niveau(90001, 20), 'effort');
});

test('au moins 3 messages par niveau, avec les exemples du parent', () => {
  for (const n of ['victoire', 'presque', 'effort']) assert.ok(MESSAGES[n].length >= 3);
  assert.ok(MESSAGES.victoire.includes('Bravo !'));
  assert.ok(MESSAGES.effort.includes('Encore un petit effort !'));
});

test('choisirMessage pioche dans la liste du bon niveau', () => {
  assert.ok(MESSAGES.victoire.includes(choisirMessage(50000, 20, () => 0.99)));
  assert.ok(MESSAGES.presque.includes(choisirMessage(70000, 20, () => 0.5)));
  assert.ok(MESSAGES.effort.includes(choisirMessage(200000, 20, () => 0)));
});

test('formatTemps', () => {
  assert.equal(formatTemps(45300), '45,3 s');
  assert.equal(formatTemps(65000), '1 min 05 s');
  assert.equal(formatTemps(125400), '2 min 05 s');
});
