import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_POINTS, calculerPoints, courbeSVG } from '../src/courbe.js';

const serie = t => ({ date: 'd', tempsMs: t, count: 20, tableMax: 10 });

test('aucune série → pas de courbe', () => {
  assert.equal(courbeSVG([], 60000), '');
});

test('une série → un point centré, pas de polyline', () => {
  const { points } = calculerPoints([serie(80000)], 60000, 300, 150);
  assert.equal(points.length, 1);
  assert.equal(points[0].x, 150);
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
  assert.ok(svg.startsWith('<svg') && svg.includes('viewBox="0 0 300 150"'));
});

test('une série très lente (oubli, appel) n\'écrase pas la courbe : échelle plafonnée, point coupé en haut', () => {
  const series = [serie(600000), ...Array.from({ length: 5 }, (_, i) => serie(55000 - i * 2000))];
  const { points, yObjectif } = calculerPoints(series, 60000, 300, 150);
  assert.equal(points[0].y, 10);
  assert.ok(yObjectif <= 80, `objectif à y=${yObjectif}, doit rester vers le milieu`);
  assert.ok(points[5].y - points[1].y > 5, 'les séries normales restent distinguables');
});
