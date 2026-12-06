// Courbe de progression : temps de chaque série, avec axes, grille et ligne d'objectif.

export const MAX_POINTS = 20;
const LARGEUR = 340;
const HAUTEUR = 210;
// Marges autour de la zone de tracé : place pour les graduations à gauche et en bas.
export const MARGES = Object.freeze({ haut: 30, droite: 14, bas: 34, gauche: 60 });

// Pas de graduation possibles (secondes) : on prend le plus petit qui donne ≤ 5 intervalles.
const PAS_S = [5, 10, 15, 30, 60, 120, 300, 600];

export function pasGraduation(maxMs) {
  const maxS = maxMs / 1000;
  return (PAS_S.find(p => maxS / p <= 5) ?? PAS_S[PAS_S.length - 1]) * 1000;
}

/** "0", "45 s", "1 min", "1 min 30" : court, pour les graduations. */
export function libelleTemps(ms) {
  const s = Math.round(ms / 1000);
  if (s === 0) return '0';
  if (s < 60) return `${s} s`;
  const reste = s % 60;
  return reste ? `${Math.floor(s / 60)} min ${String(reste).padStart(2, '0')}` : `${s / 60} min`;
}

export function calculerPoints(series, objectifMs, largeur, hauteur) {
  const dernieres = series.slice(-MAX_POINTS);
  // Échelle plafonnée à 2× l'objectif : une série anormalement lente (tablette
  // posée, appel…) est dessinée coupée en haut au lieu d'écraser la courbe.
  const plusLent = Math.max(...dernieres.map(s => s.tempsMs));
  const brut = Math.max(objectifMs * 1.5, Math.min(plusLent, objectifMs * 2));
  // Haut de l'axe arrondi à une graduation ronde.
  const pas = pasGraduation(brut);
  const maxY = Math.ceil(brut / pas) * pas;

  const { haut, droite, bas, gauche } = MARGES;
  const utileX = largeur - gauche - droite;
  const utileY = hauteur - haut - bas;
  const y = t => haut + utileY * (1 - Math.min(t, maxY) / maxY);

  // Numéro de chaque série dans l'historique (1 = la toute première).
  const premier = series.length - dernieres.length + 1;
  const points = dernieres.map((s, i) => ({
    x: dernieres.length === 1 ? gauche + utileX / 2 : gauche + (utileX * i) / (dernieres.length - 1),
    y: y(s.tempsMs),
    numero: premier + i,
  }));

  const graduationsY = [];
  for (let t = 0; t <= maxY; t += pas) graduationsY.push({ y: y(t), libelle: libelleTemps(t) });

  return { points, yObjectif: y(objectifMs), graduationsY, zone: { gauche, droite: largeur - droite, haut, bas: hauteur - bas } };
}

/** Indices des points dont on écrit le numéro : ~10 au plus, toujours le dernier. */
export function indicesLibellesX(n) {
  const pas = Math.ceil(n / 10);
  const indices = [];
  for (let i = n - 1; i >= 0; i -= pas) indices.unshift(i);
  return indices;
}

const arrondi = n => Math.round(n * 10) / 10;

export function courbeSVG(series, objectifMs) {
  if (!series.length) return '';
  const { points, yObjectif, graduationsY, zone } = calculerPoints(series, objectifMs, LARGEUR, HAUTEUR);
  const yo = arrondi(yObjectif);
  const parties = [];

  // Grille horizontale et graduations de temps.
  for (const g of graduationsY) {
    const gy = arrondi(g.y);
    parties.push(`<line class="grille" x1="${zone.gauche}" y1="${gy}" x2="${zone.droite}" y2="${gy}" />`);
    parties.push(`<text class="graduation" x="${zone.gauche - 6}" y="${gy}" text-anchor="end" dominant-baseline="middle">${g.libelle}</text>`);
  }

  // Axes.
  parties.push(`<line class="axe" x1="${zone.gauche}" y1="${zone.haut}" x2="${zone.gauche}" y2="${zone.bas}" />`);
  parties.push(`<line class="axe" x1="${zone.gauche}" y1="${zone.bas}" x2="${zone.droite}" y2="${zone.bas}" />`);
  parties.push(`<text class="titre-axe" x="${zone.gauche}" y="${zone.haut - 14}" text-anchor="middle">Temps</text>`);
  parties.push(`<text class="titre-axe" x="${(zone.gauche + zone.droite) / 2}" y="${HAUTEUR - 4}" text-anchor="middle">Séries</text>`);

  // Numéros des séries sous l'axe horizontal.
  for (const i of indicesLibellesX(points.length)) {
    const p = points[i];
    parties.push(`<text class="graduation" x="${arrondi(p.x)}" y="${zone.bas + 14}" text-anchor="middle">${p.numero}</text>`);
  }

  // Ligne d'objectif.
  parties.push(`<line class="objectif" x1="${zone.gauche}" y1="${yo}" x2="${zone.droite}" y2="${yo}" />`);
  parties.push(`<text class="libelle-objectif" x="${zone.gauche + 6}" y="${arrondi(yObjectif + 14)}">objectif</text>`);

  // Tracé.
  if (points.length > 1) {
    const liste = points.map(p => `${arrondi(p.x)},${arrondi(p.y)}`).join(' ');
    parties.push(`<polyline class="trace" points="${liste}" />`);
  }
  points.forEach((p, i) => {
    const classe = i === points.length - 1 ? ' class="dernier"' : '';
    parties.push(`<circle${classe} cx="${arrondi(p.x)}" cy="${arrondi(p.y)}" r="4" />`);
  });
  return `<svg class="courbe" viewBox="0 0 ${LARGEUR} ${HAUTEUR}" role="img" aria-label="Courbe de progression : temps de chaque série">${parties.join('')}</svg>`;
}
