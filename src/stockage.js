// Réglages et historique, persistés dans un `storage` (localStorage en prod).
// Toute erreur de lecture/écriture retombe sur des valeurs sûres.

const CLE_REGLAGES = 'tables.reglages';
const CLE_HISTORIQUE = 'tables.historique';

export const REGLAGES_PAR_DEFAUT = Object.freeze({ count: 20, tableMax: 10 });
const BORNES = { count: [5, 50], tableMax: [2, 10] };

function entierBorne(valeur, [min, max], defaut) {
  const n = parseInt(valeur, 10);
  if (Number.isNaN(n)) return defaut;
  return Math.min(max, Math.max(min, n));
}

export function normaliserReglages(brut) {
  const r = brut ?? {};
  return {
    count: entierBorne(r.count, BORNES.count, REGLAGES_PAR_DEFAUT.count),
    tableMax: entierBorne(r.tableMax, BORNES.tableMax, REGLAGES_PAR_DEFAUT.tableMax),
  };
}

function lire(storage, cle) {
  try {
    const texte = storage.getItem(cle);
    return texte == null ? null : JSON.parse(texte);
  } catch {
    return null;
  }
}

function ecrire(storage, cle, valeur) {
  try {
    storage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // stockage indisponible ou plein : on continue sans sauvegarder
  }
}

export function chargerReglages(storage) {
  return normaliserReglages(lire(storage, CLE_REGLAGES));
}

export function sauverReglages(storage, reglages) {
  ecrire(storage, CLE_REGLAGES, normaliserReglages(reglages));
}

export function chargerHistorique(storage) {
  const h = lire(storage, CLE_HISTORIQUE);
  return Array.isArray(h) ? h : [];
}

export function ajouterSerie(storage, serie) {
  const historique = [...chargerHistorique(storage), serie];
  ecrire(storage, CLE_HISTORIQUE, historique);
  return historique;
}

export function seriesComparables(historique, { count, tableMax }) {
  return historique.filter(s => s && s.count === count && s.tableMax === tableMax);
}

export function meilleurTemps(series) {
  return series.length ? Math.min(...series.map(s => s.tempsMs)) : null;
}
