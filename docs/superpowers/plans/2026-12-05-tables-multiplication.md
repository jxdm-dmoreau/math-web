# Entraînement aux tables de multiplication — plan de mise en œuvre

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** un site statique où le parent fait défiler des séries de calculs `a × b = ?`, chronométrées, avec message de fin, meilleur temps et courbe de progression.

**Architecture :** une page `index.html` avec trois écrans (réglages, calcul, résultat) affichés/masqués par `app.js`. Toute la logique est dans de petits modules ES purs (`src/`), testés avec `node --test`. `app.js` ne fait que relier ces modules au DOM, au chrono et au `localStorage`.

**Tech Stack :** HTML, CSS, JavaScript (modules ES natifs, aucun framework, aucune dépendance npm). Tests : `node --test` (Node 24). Hébergement : GitHub Pages.

**Spec :** `docs/superpowers/specs/2026-12-05-tables-multiplication-design.md`

## Global Constraints

- Aucune dépendance npm, aucune étape de build : les fichiers du dépôt sont servis tels quels.
- Les modules de `src/` (sauf `app.js`) n'accèdent ni au DOM ni à `localStorage` directement : le stockage et le hasard (`rng`) sont passés en paramètre.
- Les nombres d'un calcul vont de 1 à 10 ; `a × b` est autorisé si `min(a, b) ≤ tableMax`.
- Objectif = 3 s par calcul (`count * 3000` ms).
- Niveaux de message : `temps ≤ objectif` → victoire ; `temps ≤ objectif × 1,5` → presque ; au-delà → encouragement.
- Réglages par défaut : 20 calculs, table max 10. Bornes : nombre de calculs 5 à 50, table max 2 à 10.
- Clés `localStorage` : `tables.reglages` et `tables.historique`.
- Meilleur temps et courbe : uniquement les séries de mêmes `count` et `tableMax` que la série en cours.
- Textes de l'interface en français.

## Review Focus

1. **Plus de calculs demandés que de calculs distincts possibles** (ex. 50 calculs en table max 2, qui n'en a que 36) : la série doit quand même contenir `count` calculs, et jamais deux fois le même d'affilée. → test dans la tâche 1.
2. **`localStorage` corrompu ou indisponible** (JSON invalide, navigation privée qui lève une exception) : l'appli doit fonctionner avec les valeurs par défaut, sans planter. → tests dans la tâche 3.
3. **Réglage hors bornes ou vide** (`0`, `999`, `""`, `"abc"`) : ramené dans les bornes ou à la valeur par défaut. → test dans la tâche 3.
4. **Double appui rapide sur « Suivant »** : ne doit pas sauter un calcul. Les appuis à moins de 250 ms du précédent sont ignorés. → vérification manuelle dans la tâche 5.
5. **Courbe avec 0, 1 ou beaucoup de séries** : 0 → pas de courbe ; 1 → un seul point ; plus de 20 → seules les 20 dernières. → tests dans la tâche 4.

---

### Task 1 : Dépôt, outillage de test et génération des calculs

**Files :**
- Create : `package.json`, `.gitignore`, `src/calculs.js`
- Test : `tests/calculs.test.js`

**Interfaces :**
- Produces :
  - `calculsAutorises(tableMax: number) -> Array<[number, number]>` : toutes les paires ordonnées `[a, b]` avec `a, b ∈ 1..10` et `min(a, b) ≤ tableMax`.
  - `genererSerie(count: number, tableMax: number, rng: () => number = Math.random) -> Array<[number, number]>` : `count` paires tirées dans `calculsAutorises(tableMax)`, sans doublon tant que la réserve n'est pas épuisée ; quand elle l'est, on la remélange, et deux paires consécutives ne sont jamais identiques.

- [ ] **Step 1 : Initialiser le dépôt**

`git init`, puis `package.json` minimal : `{"name": "math-web", "private": true, "type": "module", "scripts": {"test": "node --test tests/"}}`. `.gitignore` : `node_modules/`.

- [ ] **Step 2 : Écrire les tests qui échouent**

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculsAutorises, genererSerie } from '../src/calculs.js';

test('table max 10 : 100 calculs', () => {
  assert.equal(calculsAutorises(10).length, 100);
});
test('table max 7 : 8×3 autorisé, 8×9 interdit', () => {
  const cles = calculsAutorises(7).map(([a, b]) => `${a}x${b}`);
  assert.ok(cles.includes('8x3') && cles.includes('3x8'));
  assert.ok(!cles.includes('8x9') && !cles.includes('9x8'));
});
test('table max 2 : 36 calculs', () => {
  assert.equal(calculsAutorises(2).length, 36);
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
```

- [ ] **Step 3 : Lancer les tests, vérifier qu'ils échouent**

Run : `npm test` — Expected : FAIL (module `src/calculs.js` introuvable).

- [ ] **Step 4 : Implémenter `calculsAutorises` et `genererSerie` dans `src/calculs.js`**

Mélange de Fisher-Yates avec `rng`. Quand la réserve est épuisée, remélanger ; si la première paire du nouveau mélange est égale à la dernière émise, l'échanger avec la suivante.

- [ ] **Step 5 : Lancer les tests, vérifier qu'ils passent**

Run : `npm test` — Expected : tous PASS.

- [ ] **Step 6 : Commit**

```bash
git add package.json .gitignore src/calculs.js tests/calculs.test.js docs/
git commit -m "feat: génération des séries de calculs"
```

---

### Task 2 : Objectif, niveaux de message et format du temps

**Files :**
- Create : `src/resultat.js`
- Test : `tests/resultat.test.js`

**Interfaces :**
- Produces :
  - `objectifMs(count: number) -> number` = `count * 3000`.
  - `niveau(tempsMs: number, count: number) -> 'victoire' | 'presque' | 'effort'`.
  - `MESSAGES: { victoire: string[], presque: string[], effort: string[] }` : au moins 3 messages par niveau, dont « Bravo ! » (victoire) et « Encore un petit effort ! » (effort).
  - `choisirMessage(tempsMs: number, count: number, rng: () => number = Math.random) -> string`.
  - `formatTemps(ms: number) -> string` : moins de 60 s → `"45,3 s"` ; sinon `"1 min 05 s"`.

- [ ] **Step 1 : Écrire les tests qui échouent**

```js
test('objectif : 60 s pour 20, 30 s pour 10', () => {
  assert.equal(objectifMs(20), 60000);
  assert.equal(objectifMs(10), 30000);
});
test('niveaux aux bornes (20 calculs)', () => {
  assert.equal(niveau(60000, 20), 'victoire');
  assert.equal(niveau(60001, 20), 'presque');
  assert.equal(niveau(90000, 20), 'presque');
  assert.equal(niveau(90001, 20), 'effort');
});
test('choisirMessage pioche dans la liste du bon niveau', () => {
  assert.ok(MESSAGES.victoire.includes(choisirMessage(50000, 20, () => 0.99)));
  assert.ok(MESSAGES.effort.includes(choisirMessage(200000, 20, () => 0)));
});
test('formatTemps', () => {
  assert.equal(formatTemps(45300), '45,3 s');
  assert.equal(formatTemps(65000), '1 min 05 s');
  assert.equal(formatTemps(125400), '2 min 05 s');
});
```

(imports comme en tâche 1, depuis `../src/resultat.js`)

- [ ] **Step 2 : Lancer les tests** — `npm test` — Expected : FAIL sur `resultat.test.js`.
- [ ] **Step 3 : Implémenter `src/resultat.js`** selon les signatures ci-dessus. Au-delà de 60 s, les secondes sont tronquées.
- [ ] **Step 4 : Lancer les tests** — `npm test` — Expected : tous PASS.
- [ ] **Step 5 : Commit** — `git commit -m "feat: objectif, messages de fin et format du temps"`

---

### Task 3 : Réglages et historique (stockage)

**Files :**
- Create : `src/stockage.js`
- Test : `tests/stockage.test.js`

**Interfaces :**
- Types :
  - `Reglages = { count: number, tableMax: number }`
  - `Serie = { date: string /* ISO */, tempsMs: number, count: number, tableMax: number }`
  - `storage` : objet avec `getItem(cle)` / `setItem(cle, valeur)` (`window.localStorage` en prod, faux objet en test).
- Produces :
  - `REGLAGES_PAR_DEFAUT: Reglages` = `{ count: 20, tableMax: 10 }`.
  - `normaliserReglages(brut: any) -> Reglages` : convertit en entier, ramène dans les bornes (5–50, 2–10), et prend la valeur par défaut si ce n'est pas un nombre.
  - `chargerReglages(storage) -> Reglages`, `sauverReglages(storage, r: Reglages) -> void`.
  - `chargerHistorique(storage) -> Serie[]`, `ajouterSerie(storage, s: Serie) -> Serie[]` (renvoie l'historique mis à jour).
  - `seriesComparables(historique: Serie[], r: Reglages) -> Serie[]` : mêmes `count` et `tableMax`, dans l'ordre chronologique.
  - `meilleurTemps(series: Serie[]) -> number | null`.
- Toutes les fonctions qui lisent ou écrivent attrapent les exceptions (JSON invalide, `storage` qui lève) et retombent sur les valeurs par défaut ou `[]`, ou ne font rien.

- [ ] **Step 1 : Écrire les tests qui échouent**

```js
const fauxStorage = (init = {}) => {
  const d = { ...init };
  return { getItem: k => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); }, d };
};
const storageCasse = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };

test('réglages par défaut si rien de stocké', () => {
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
});
test('JSON corrompu → valeurs par défaut', () => {
  const s = fauxStorage({ 'tables.reglages': '{oups', 'tables.historique': 'pas du json' });
  assert.deepEqual(chargerReglages(s), { count: 20, tableMax: 10 });
  assert.deepEqual(chargerHistorique(s), []);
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
```

- [ ] **Step 2 : Lancer les tests** — `npm test` — Expected : FAIL sur `stockage.test.js`.
- [ ] **Step 3 : Implémenter `src/stockage.js`** selon les interfaces ci-dessus.
- [ ] **Step 4 : Lancer les tests** — `npm test` — Expected : tous PASS.
- [ ] **Step 5 : Commit** — `git commit -m "feat: réglages et historique en localStorage"`

---

### Task 4 : Courbe de progression en SVG

**Files :**
- Create : `src/courbe.js`
- Test : `tests/courbe.test.js`

**Interfaces :**
- Consumes : `Serie` (tâche 3).
- Produces :
  - `MAX_POINTS = 20`.
  - `calculerPoints(series: Serie[], objectifMs: number, largeur: number, hauteur: number) -> { points: Array<{x: number, y: number}>, yObjectif: number }` : garde les `MAX_POINTS` dernières séries. L'axe Y va de 0 à `max(objectifMs × 1,5, plus grand temps)` (0 en bas). Les X sont répartis régulièrement ; avec un seul point, il est centré.
  - `courbeSVG(series: Serie[], objectifMs: number) -> string` : `''` si `series` est vide. Sinon un `<svg viewBox="0 0 300 150">` qui contient une `<polyline>` (si 2 points ou plus), un `<circle>` par point (le dernier avec `class="dernier"`) et une `<line class="objectif">` horizontale.

- [ ] **Step 1 : Écrire les tests qui échouent**

```js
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
  const series = Array.from({ length: 30 }, (_, i) => serie(60000 + i * 1000));
  assert.equal(calculerPoints(series, 60000, 300, 150).points.length, 20);
});
test('temps plus court → point plus haut ; objectif dans le cadre', () => {
  const { points, yObjectif } = calculerPoints([serie(90000), serie(45000)], 60000, 300, 150);
  assert.ok(points[1].y < points[0].y);
  assert.ok(yObjectif > 0 && yObjectif < 150);
});
test('le dernier point est marqué', () => {
  assert.ok(courbeSVG([serie(90000), serie(70000)], 60000).includes('class="dernier"'));
});
```

- [ ] **Step 2 : Lancer les tests** — `npm test` — Expected : FAIL sur `courbe.test.js`.
- [ ] **Step 3 : Implémenter `src/courbe.js`.** Garder une petite marge intérieure (~10 px) pour que les points ne soient pas coupés au bord ; les tests tolèrent la marge sauf pour le point unique centré à `largeur / 2`.
- [ ] **Step 4 : Lancer les tests** — `npm test` — Expected : tous PASS.
- [ ] **Step 5 : Commit** — `git commit -m "feat: courbe de progression SVG"`

---

### Task 5 : Interface (trois écrans, chrono, câblage)

**Files :**
- Create : `index.html`, `style.css`, `src/app.js`

**Interfaces :**
- Consumes : `genererSerie` (T1) ; `objectifMs`, `choisirMessage`, `formatTemps` (T2) ; `chargerReglages`, `sauverReglages`, `normaliserReglages`, `chargerHistorique`, `ajouterSerie`, `seriesComparables`, `meilleurTemps` (T3) ; `courbeSVG` (T4).

**Comportement à implémenter :**
- `index.html` charge `style.css` et `<script type="module" src="src/app.js">`. Trois `<section>` : `#reglages`, `#calcul`, `#resultat`. Une seule est visible à la fois (attribut `hidden`).
- **Réglages :** deux champs nombre (« Nombre de calculs », « Table maximum ») préremplis par `chargerReglages(localStorage)`, et un bouton « Commencer ». Au clic, on normalise, on sauvegarde, on génère la série et on passe à l'écran calcul.
- **Calcul :** le calcul `a × b = ?` en très grand (au moins ~20 % de la hauteur de l'écran), la progression `i / count`, et un gros bouton « Suivant ». Le chrono (`performance.now()`) démarre à l'affichage du premier calcul. Les appuis à moins de 250 ms du précédent sont ignorés. Au dernier « Suivant », on arrête le chrono, on enregistre la `Serie` (date ISO) avec `ajouterSerie` et on passe à l'écran résultat. Pas de chrono visible pendant la série. Un petit lien « Arrêter » ramène aux réglages sans rien enregistrer.
- **Résultat :** `formatTemps(temps)`, `choisirMessage(...)`, « Meilleur temps : … » (comparables, nouvel essai inclus), l'objectif (« Objectif : 1 min 00 s ») et `courbeSVG(comparables, objectifMs(count))`. Boutons « Recommencer » (nouvelle série, mêmes réglages) et « Réglages ».
- `style.css` : mise en page centrée, lisible sur tablette en portrait comme en paysage, boutons d'au moins 64 px de haut. Le `circle.dernier` a une couleur distincte, et `line.objectif` est en pointillés.

- [ ] **Step 1 : Écrire `index.html`, `style.css` et `src/app.js`** selon le comportement ci-dessus.
- [ ] **Step 2 : Vérifier que les tests unitaires passent toujours** — `npm test` — Expected : tous PASS.
- [ ] **Step 3 : Vérification manuelle dans le navigateur**

Run : `python3 -m http.server 8000`, puis ouvrir `http://localhost:8000`. Vérifier :
1. Une série de 5 calculs en table max 3 : aucun calcul ne dépasse la table 3 côté petit facteur, le résultat s'affiche avec temps, message, meilleur temps et un point de courbe.
2. Une deuxième série avec les mêmes réglages donne deux points reliés ; avec d'autres réglages, la courbe repart de zéro.
3. Un double-clic très rapide sur « Suivant » n'avance que d'un calcul.
4. Les réglages saisis (ex. `0` et `99`) sont corrigés à 5 et 10 et retrouvés après rechargement de la page.
5. Après `localStorage.setItem('tables.historique', '{oups')` dans la console puis rechargement, l'appli fonctionne.
6. La console ne montre aucune erreur.

- [ ] **Step 4 : Commit** — `git commit -m "feat: interface des trois écrans"`

---

### Task 6 : Publication sur GitHub Pages

> Action visible publiquement : demander confirmation au parent avant d'exécuter cette tâche. Avec un compte gratuit, GitHub Pages exige un dépôt **public**.

**Files :**
- Create : `README.md` (2-3 lignes : ce que c'est, l'URL, `npm test`)

- [ ] **Step 1 : Écrire `README.md` et le committer** — `git commit -m "docs: README"`
- [ ] **Step 2 : Créer le dépôt et pousser** — `gh repo create math-web --public --source=. --push`
- [ ] **Step 3 : Activer Pages sur la branche principale** — `gh api -X POST repos/jxdm-dmoreau/math-web/pages -f 'source[branch]=main' -f 'source[path]=/'` (adapter `main`/`master` à `git branch --show-current`).
- [ ] **Step 4 : Vérifier le déploiement** — `gh api repos/jxdm-dmoreau/math-web/pages --jq .status` jusqu'à `built`, puis `curl -sI https://jxdm-dmoreau.github.io/math-web/` — Expected : `HTTP/2 200`. Ouvrir l'URL et faire une série.
- [ ] **Step 5 : Ajouter l'URL au README, committer et pousser.**
