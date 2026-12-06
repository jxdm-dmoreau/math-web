import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_POINTS, MARGES, calculerPoints, courbeSVG, pasGraduation, libelleTemps, indicesLibellesX,
} from '../src/courbe.js';

const serie = t => ({ date: 'd', tempsMs: t, count: 20, tableMax: 10 });

test('aucune série → pas de courbe', () => {
  assert.equal(courbeSVG([], 60000), '');
});

test('une série → un point centré dans la zone de tracé, pas de polyline', () => {
  const { points } = calculerPoints([serie(80000)], 60000, 300, 150);
  assert.equal(points.length, 1);
  assert.equal(points[0].x, MARGES.gauche + (300 - MARGES.gauche - MARGES.droite) / 2);
  const svg = courbeSVG([serie(80000)], 60000);
  assert.ok(svg.includes('<circle') && !svg.includes('<polyline'));
});

test('plus de 20 séries → 20 points', () => {
  assert.equal(MAX_POINTS, 20);
  const series = Array.from({ length: 30 }, (_, i) => serie(60000 + i * 1000));
  assert.equal(calculerPoints(series, 60000, 300, 150).points.length, 20);
});

test('temps plus court → point plus bas (0 en bas) ; objectif dans le cadre', () => {
  const { points, yObjectif } = calculerPoints([serie(90000), serie(45000)], 60000, 300, 150);
  assert.ok(points[1].y > points[0].y);
  assert.ok(yObjectif > 0 && yObjectif < 150);
});

test('temps très long : tous les points restent dans le cadre', () => {
  const { points } = calculerPoints([serie(300000), serie(40000)], 60000, 300, 150);
  assert.ok(points.every(p => p.y >= 0 && p.y <= 150 && p.x >= 0 && p.x <= 300));
});

test('le dernier point est marqué, polyline et ligne objectif présentes', () => {
  const svg = courbeSVG([serie(90000), serie(70000)], 60000);
  assert.ok(svg.includes('class="dernier"'));
  assert.ok(svg.includes('<polyline'));
  assert.ok(svg.includes('class="objectif"'));
  assert.ok(svg.startsWith('<svg') && svg.includes('viewBox="0 0 340 210"'));
});

test('une série très lente (oubli, appel) n\'écrase pas la courbe : échelle plafonnée, point coupé en haut', () => {
  const series = [serie(600000), ...Array.from({ length: 5 }, (_, i) => serie(55000 - i * 2000))];
  const { points, yObjectif } = calculerPoints(series, 60000, 300, 150);
  assert.equal(points[0].y, MARGES.haut);
  assert.ok(yObjectif <= 80, `objectif à y=${yObjectif}, doit rester vers le milieu`);
  assert.ok(points[5].y - points[1].y > 5, 'les séries normales restent distinguables');
});

test('pas de graduation : rond, au plus 5 intervalles', () => {
  assert.equal(pasGraduation(90000), 30000);
  assert.equal(pasGraduation(120000), 30000);
  assert.equal(pasGraduation(45000), 10000);
  assert.equal(pasGraduation(300000), 60000);
});

test('libellés de temps courts', () => {
  assert.equal(libelleTemps(0), '0');
  assert.equal(libelleTemps(30000), '30 s');
  assert.equal(libelleTemps(60000), '1 min');
  assert.equal(libelleTemps(90000), '1 min 30');
});

test('graduations Y : de 0 en bas jusqu\'en haut de la zone, objectif 1 min → 0, 30 s … 2 min', () => {
  const { graduationsY } = calculerPoints([serie(110000)], 60000, 340, 210);
  assert.deepEqual(graduationsY.map(g => g.libelle), ['0', '30 s', '1 min', '1 min 30', '2 min']);
  assert.equal(graduationsY[0].y, 210 - MARGES.bas);
  assert.equal(graduationsY.at(-1).y, MARGES.haut);
});

test('numéros de série : ceux de l\'historique complet, pas seulement des 20 derniers', () => {
  const series = Array.from({ length: 25 }, () => serie(60000));
  const { points } = calculerPoints(series, 60000, 340, 210);
  assert.equal(points[0].numero, 6);
  assert.equal(points.at(-1).numero, 25);
});

test('libellés X : 10 au plus, le dernier toujours présent', () => {
  assert.deepEqual(indicesLibellesX(3), [0, 1, 2]);
  const vingt = indicesLibellesX(20);
  assert.ok(vingt.length <= 10 && vingt.at(-1) === 19);
});

test('le SVG contient axes, grille, graduations et titres', () => {
  const svg = courbeSVG([serie(90000), serie(70000)], 60000);
  for (const attendu of ['class="axe"', 'class="grille"', '>1 min<', '>Temps<', '>Séries<', '>objectif<']) {
    assert.ok(svg.includes(attendu), attendu);
  }
});
