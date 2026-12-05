// Courbe de progression : temps de chaque série, avec la ligne d'objectif.

export const MAX_POINTS = 20;
const LARGEUR = 300;
const HAUTEUR = 150;
const MARGE = 10;

export function calculerPoints(series, objectifMs, largeur, hauteur) {
  const dernieres = series.slice(-MAX_POINTS);
  // Échelle plafonnée à 2× l'objectif : une série anormalement lente (tablette
  // posée, appel…) est dessinée coupée en haut au lieu d'écraser la courbe.
  const plusLent = Math.max(...dernieres.map(s => s.tempsMs));
  const maxY = Math.max(objectifMs * 1.5, Math.min(plusLent, objectifMs * 2));
  const utileX = largeur - 2 * MARGE;
  const utileY = hauteur - 2 * MARGE;
  const y = t => MARGE + utileY * (1 - Math.min(t, maxY) / maxY);

  const points = dernieres.map((s, i) => ({
    x: dernieres.length === 1 ? largeur / 2 : MARGE + (utileX * i) / (dernieres.length - 1),
    y: y(s.tempsMs),
  }));
  return { points, yObjectif: y(objectifMs) };
}

const arrondi = n => Math.round(n * 10) / 10;

export function courbeSVG(series, objectifMs) {
  if (!series.length) return '';
  const { points, yObjectif } = calculerPoints(series, objectifMs, LARGEUR, HAUTEUR);
  const yo = arrondi(yObjectif);
  const parties = [
    `<line class="objectif" x1="0" y1="${yo}" x2="${LARGEUR}" y2="${yo}" />`,
  ];
  if (points.length > 1) {
    const liste = points.map(p => `${arrondi(p.x)},${arrondi(p.y)}`).join(' ');
    parties.push(`<polyline class="trace" points="${liste}" />`);
  }
  points.forEach((p, i) => {
    const classe = i === points.length - 1 ? ' class="dernier"' : '';
    parties.push(`<circle${classe} cx="${arrondi(p.x)}" cy="${arrondi(p.y)}" r="4" />`);
  });
  return `<svg class="courbe" viewBox="0 0 ${LARGEUR} ${HAUTEUR}" role="img" aria-label="Courbe de progression">${parties.join('')}</svg>`;
}
