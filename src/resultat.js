// Objectif, message de fin et affichage du temps.

const MS_PAR_CALCUL = 3000;

export const MESSAGES = {
  victoire: ['Bravo !', 'Champion·ne !', 'Incroyable, objectif atteint !', 'Super rapide !'],
  presque: ['Presque !', 'Tu y es presque !', "Encore un peu et c'est gagné !"],
  effort: ['Encore un petit effort !', 'Continue, tu progresses !', "Courage, l'entraînement paie !"],
};

export function objectifMs(count) {
  return count * MS_PAR_CALCUL;
}

export function niveau(tempsMs, count) {
  const objectif = objectifMs(count);
  if (tempsMs <= objectif) return 'victoire';
  if (tempsMs <= objectif * 1.5) return 'presque';
  return 'effort';
}

export function choisirMessage(tempsMs, count, rng = Math.random) {
  const liste = MESSAGES[niveau(tempsMs, count)];
  return liste[Math.min(Math.floor(rng() * liste.length), liste.length - 1)];
}

/** "45,3 s" sous la minute, sinon "1 min 05 s" (valeurs tronquées). */
export function formatTemps(ms) {
  if (ms < 60000) {
    return `${(Math.floor(ms / 100) / 10).toFixed(1).replace('.', ',')} s`;
  }
  const secondes = Math.floor(ms / 1000);
  const min = Math.floor(secondes / 60);
  return `${min} min ${String(secondes % 60).padStart(2, '0')} s`;
}
