// Génération des calculs de multiplication.

const MIN = 2;
const MAX = 9;

/** Toutes les paires [a, b] (2..9, on saute les tables trop faciles de 1 et 10) dont le plus petit facteur est ≤ tableMax. */
export function calculsAutorises(tableMax) {
  const paires = [];
  for (let a = MIN; a <= MAX; a++) {
    for (let b = MIN; b <= MAX; b++) {
      if (Math.min(a, b) <= tableMax) paires.push([a, b]);
    }
  }
  return paires;
}

function melanger(liste, rng) {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

const memePaire = (p, q) => p && q && p[0] === q[0] && p[1] === q[1];

/**
 * Série de `count` calculs : pas de doublon tant que la réserve n'est pas
 * épuisée, puis on remélange ; jamais deux calculs identiques de suite.
 */
export function genererSerie(count, tableMax, rng = Math.random) {
  const reserve = calculsAutorises(tableMax);
  const serie = [];
  while (serie.length < count) {
    const lot = melanger(reserve, rng);
    if (lot.length > 1 && memePaire(lot[0], serie[serie.length - 1])) {
      [lot[0], lot[1]] = [lot[1], lot[0]];
    }
    serie.push(...lot.slice(0, count - serie.length));
  }
  return serie;
}
