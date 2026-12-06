// Câblage de l'interface : écrans, chrono, stockage.
import { genererSerie } from './calculs.js';
import { objectifMs, choisirMessage, formatTemps } from './resultat.js';
import {
  chargerReglages, sauverReglages, normaliserReglages,
  ajouterSerie, chargerHistorique, seriesComparables, meilleurTemps,
} from './stockage.js';
import { courbeSVG } from './courbe.js';
import { chargerVersion } from './version-affichage.js';

const ANTI_REBOND_MS = 250;
const $ = id => document.getElementById(id);

// localStorage peut lever rien qu'à l'accès (certains modes privés).
let storage;
try { storage = window.localStorage; } catch { storage = null; }
if (!storage) storage = { getItem: () => null, setItem: () => {} };

const ecrans = ['reglages', 'calcul', 'resultat', 'ecran-progression'];
function afficher(nom) {
  for (const e of ecrans) $(e).hidden = e !== nom;
}

let reglages = chargerReglages(storage);
let serie = [];
let index = 0;
let debut = 0;
let dernierAppui = 0;

function remplirReglages() {
  $('champ-count').value = reglages.count;
  $('champ-table').value = reglages.tableMax;
}

function afficherCalcul() {
  const [a, b] = serie[index];
  $('operation').textContent = `${a} × ${b} = ?`;
  $('progression').textContent = `${index + 1} / ${serie.length}`;
}

function demarrer() {
  serie = genererSerie(reglages.count, reglages.tableMax);
  index = 0;
  afficher('calcul');
  afficherCalcul();
  debut = performance.now();
  dernierAppui = debut;
  $('suivant').focus();
}

function terminer(tempsMs) {
  const { count, tableMax } = reglages;
  const historique = ajouterSerie(storage, {
    date: new Date().toISOString(), tempsMs, count, tableMax,
  });
  const comparables = seriesComparables(historique, reglages);

  $('message').textContent = choisirMessage(tempsMs, count);
  $('temps').textContent = formatTemps(tempsMs);
  $('objectif').textContent = `Objectif : ${formatTemps(objectifMs(count))}`;
  $('meilleur').textContent = `Meilleur temps : ${formatTemps(meilleurTemps(comparables))}`;
  $('courbe').innerHTML = courbeSVG(comparables, objectifMs(count));
  afficher('resultat');
  $('recommencer').focus();
}

$('form-reglages').addEventListener('submit', evt => {
  evt.preventDefault();
  reglages = normaliserReglages({
    count: $('champ-count').value,
    tableMax: $('champ-table').value,
  });
  sauverReglages(storage, reglages);
  remplirReglages();
  demarrer();
});

$('suivant').addEventListener('click', () => {
  const maintenant = performance.now();
  if (maintenant - dernierAppui < ANTI_REBOND_MS) return;
  dernierAppui = maintenant;

  index++;
  if (index >= serie.length) {
    terminer(Math.round(maintenant - debut));
  } else {
    afficherCalcul();
  }
});

// Progression pour les réglages saisis (sans les enregistrer ni jouer de série).
function afficherProgression() {
  const r = normaliserReglages({ count: $('champ-count').value, tableMax: $('champ-table').value });
  const comparables = seriesComparables(chargerHistorique(storage), r);
  $('progression-reglages').textContent = `${r.count} calculs, tables jusqu'à ${r.tableMax}`;
  $('progression-objectif').textContent = `Objectif : ${formatTemps(objectifMs(r.count))}`;
  if (comparables.length) {
    $('progression-meilleur').textContent =
      `Meilleur temps : ${formatTemps(meilleurTemps(comparables))} (${comparables.length} série${comparables.length > 1 ? 's' : ''})`;
    $('progression-courbe').innerHTML = courbeSVG(comparables, objectifMs(r.count));
  } else {
    $('progression-meilleur').textContent = 'Pas encore de série avec ces réglages.';
    $('progression-courbe').innerHTML = '';
  }
  afficher('ecran-progression');
  $('progression-retour').focus();
}

$('voir-progression').addEventListener('click', afficherProgression);
$('progression-retour').addEventListener('click', () => afficher('reglages'));
$('arreter').addEventListener('click', () => { remplirReglages(); afficher('reglages'); });
$('recommencer').addEventListener('click', demarrer);
$('vers-reglages').addEventListener('click', () => { remplirReglages(); afficher('reglages'); });

remplirReglages();
afficher('reglages');
chargerVersion().then(v => { $('version').textContent = v; });
