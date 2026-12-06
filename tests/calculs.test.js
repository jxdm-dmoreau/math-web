import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculsAutorises, genererSerie } from '../src/calculs.js';

test('table max 9 : 64 calculs, jamais de facteur 1 ni 10', () => {
  const paires = calculsAutorises(9);
  assert.equal(paires.length, 64);
  assert.ok(paires.every(([a, b]) => a >= 2 && a <= 9 && b >= 2 && b <= 9));
});

test('table max 7 : 8×3 autorisé, 8×9 interdit', () => {
  const cles = calculsAutorises(7).map(([a, b]) => `${a}x${b}`);
  assert.ok(cles.includes('8x3') && cles.includes('3x8'));
  assert.ok(!cles.includes('8x9') && !cles.includes('9x8'));
});

test('table max 2 : 15 calculs (table de 2, de 2×2 à 2×9 et 9×2)', () => {
  assert.equal(calculsAutorises(2).length, 15);
});

test('série de 20 : 20 calculs distincts et autorisés', () => {
  const serie = genererSerie(20, 7);
  assert.equal(serie.length, 20);
  assert.equal(new Set(serie.map(String)).size, 20);
  assert.ok(serie.every(([a, b]) => Math.min(a, b) <= 7));
});

test('50 calculs en table max 2 : complet, jamais deux identiques de suite', () => {
  for (let essai = 0; essai < 50; essai++) {
    const serie = genererSerie(50, 2);
    assert.equal(serie.length, 50);
    for (let i = 1; i < serie.length; i++) {
      assert.notDeepEqual(serie[i], serie[i - 1]);
    }
  }
});

test('rng injecté : résultat reproductible', () => {
  const rng = () => 0.42;
  assert.deepEqual(genererSerie(10, 5, rng), genererSerie(10, 5, rng));
});
