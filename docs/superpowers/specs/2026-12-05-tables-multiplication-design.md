# Entraînement aux tables de multiplication — conception

Date : 2026-12-05

## Intention

Un site pour que ma fille s'entraîne aux tables de multiplication. Elle répond
**à voix haute** ; le parent vérifie et appuie sur « Suivant ». Objectif à
atteindre : **20 calculs en 1 minute**. L'appli doit l'encourager et lui montrer
ses progrès.

## Objectifs

- Afficher une série de calculs (`a × b = ?`), un à la fois, très lisibles.
- Mesurer le temps de la série et l'afficher à la fin, avec un message
  d'encouragement adapté au résultat.
- Montrer le meilleur temps et une courbe de progression.
- Réglages simples : nombre de calculs, table maximum.

## Non-objectifs

- Pas de saisie de réponse par l'enfant, pas de correction automatique, pas de
  comptage d'erreurs (le parent vérifie oralement).
- Pas de compte, pas de serveur, pas de synchronisation entre appareils.
- Pas de gestion de plusieurs enfants.

## Anti-objectifs

- Un message décourageant alors qu'elle a bien réussi (d'où les messages liés au
  temps, voir plus bas).
- Une courbe qui mélange des séries non comparables et donne une fausse
  impression de régression.

## Contraintes

- Fonctionne dans un navigateur (tablette ou ordinateur), sans installation.
- Hébergé gratuitement sur GitHub Pages (compte gh `jxdm-dmoreau`, droit `repo`
  vérifié).
- Données conservées en `localStorage` : propres à un navigateur sur un appareil,
  perdues si on vide les données du navigateur. Accepté.

## Approches envisagées

1. **Page HTML + JavaScript sans framework, sur GitHub Pages** — retenue.
   Trois écrans seulement ; rien à installer ni à maintenir.
2. **Même chose en PWA installable** (icône, hors ligne, plein écran) — écartée
   pour l'instant ; pourra être ajoutée par-dessus l'option 1.
3. **Vite + React/Svelte** — écartée : complexité inutile pour cette taille.

## Ce qui est décidé

### Écrans

1. **Réglages / accueil** : nombre de calculs (défaut 20), table max (défaut 10),
   bouton « Commencer ». Réglages mémorisés en `localStorage`.
2. **Calcul** : le calcul en très grand (`5 × 6 = ?`), un gros bouton
   « Suivant », un indicateur de progression (ex. `7 / 20`). Le chrono démarre à
   l'affichage du premier calcul et s'arrête quand on appuie sur « Suivant » au
   dernier.
3. **Résultat** : temps total, message, meilleur temps, courbe de progression,
   bouton « Recommencer ».

### Génération des calculs

- Avec une table max `M`, un calcul `a × b` est autorisé si
  `min(a, b) ≤ M`, avec `a` et `b` entre 1 et 10.
  Ex. avec `M = 7` : `8 × 3` possible (table de 3), `8 × 9` impossible.
- Tirage aléatoire parmi les calculs autorisés.

### Erreurs

- Si elle se trompe, le parent attend la bonne réponse avant « Suivant » ; le
  chrono continue. Aucune trace des erreurs.

### Objectif et messages

- Objectif = **3 s par calcul** (60 s pour 20, 30 s pour 10).
- Message tiré au hasard dans une liste qui dépend du temps :
  - temps ≤ objectif → victoire (« Bravo ! », « Champion·ne ! »…)
  - temps ≤ objectif × 1,5 → « Presque ! »…
  - au-delà → encouragement (« Encore un petit effort ! »…)

### Historique, meilleur temps, courbe

- Chaque série terminée est enregistrée : date, temps, nombre de calculs,
  table max.
- Meilleur temps et courbe ne prennent en compte que les séries faites **avec
  les mêmes réglages** que la série en cours.
- Courbe en SVG fait main (sans librairie) : temps de chaque série, ligne
  horizontale de l'objectif, dernier point mis en évidence.

## Laissé au constructeur

- Style visuel (couleurs, police), tant que le calcul est très gros et le
  bouton facile à toucher.
- Texte exact des messages (quelques variantes par niveau).
- Choix d'éviter ou non deux fois le même calcul dans une série.
- Bornes des réglages (ex. nombre de calculs de 5 à 50, table max de 2 à 10).
- Ce que fait la courbe avec très peu de points (0 ou 1 série).
