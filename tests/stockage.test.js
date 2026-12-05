import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  REGLAGES_PAR_DEFAUT, normaliserReglages, chargerReglages, sauverReglages,
  chargerHistorique, ajouterSerie, seriesComparables, meilleurTemps,
} from '../src/stockage.js';

const fauxStorage = (init = {}) => {
  const d = { ...init };
  return { getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, d };
};
const storageCasse = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };

test('réglages par défaut si rien de stocké', () => {
  assert.deepEqual(REGLAGES_PAR_DEFAUT, { count: 20, tableMax: 10 });
  assert.deepEqual(chargerReglages(fauxStorage()), { count: 20, tableMax: 10 });
});

test('aller-retour des réglages', () => {
  const s = fauxStorage();
  sauverReglages(s, { count: 10, tableMax: 7 });
  assert.deepEqual(chargerReglages(s), { count: 10, tableMax: 7 });
});

test('normalisation des réglages', () => {
  assert.deepEqual(normaliserReglages({ count: 0, tableMax: 999 }), { count: 5, tableMax: 10 });
  assert.deepEqual(normaliserReglages({ count: '', tableMax: 'abc' }), { count: 20, tableMax: 10 });
  assert.deepEqual(normaliserReglages({ count: '12', tableMax: '1' }), { count: 12, tableMax: 2 });
  assert.deepEqual(normaliserReglages(null), { count: 20, tableMax: 10 });
});

test('JSON corrompu → valeurs par défaut', () => {
  const s = fauxStorage({ 'tables.reglages': '{oups', 'tables.historique': 'pas du json' });
  assert.deepEqual(chargerReglages(s), { count: 20, tableMax: 10 });
  assert.deepEqual(chargerHistorique(s), []);
});

test('historique stocké mais pas un tableau → []', () => {
  assert.deepEqual(chargerHistorique(fauxStorage({ 'tables.historique': '{"a":1}' })), []);
});

test('storage qui lève → aucune exception', () => {
  assert.deepEqual(chargerReglages(storageCasse), { count: 20, tableMax: 10 });
  assert.deepEqual(chargerHistorique(storageCasse), []);
  assert.doesNotThrow(() => sauverReglages(storageCasse, { count: 10, tableMax: 5 }));
  assert.doesNotThrow(() => ajouterSerie(storageCasse, { date: 'd', tempsMs: 1, count: 10, tableMax: 5 }));
});

test('historique, séries comparables et meilleur temps', () => {
  const s = fauxStorage();
  ajouterSerie(s, { date: '2026-12-01', tempsMs: 80000, count: 20, tableMax: 10 });
  ajouterSerie(s, { date: '2026-12-02', tempsMs: 30000, count: 10, tableMax: 10 });
  ajouterSerie(s, { date: '2026-12-03', tempsMs: 70000, count: 20, tableMax: 10 });
  const comp = seriesComparables(chargerHistorique(s), { count: 20, tableMax: 10 });
  assert.deepEqual(comp.map(x => x.tempsMs), [80000, 70000]);
  assert.equal(meilleurTemps(comp), 70000);
  assert.equal(meilleurTemps([]), null);
});
