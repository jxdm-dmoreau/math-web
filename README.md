# Tables de multiplication

[![Déploiement](https://github.com/jxdm-dmoreau/math-web/actions/workflows/deploiement.yml/badge.svg)](https://github.com/jxdm-dmoreau/math-web/actions/workflows/deploiement.yml)

Petit site pour s'entraîner aux tables de multiplication : l'enfant répond à voix haute, le parent appuie sur « Suivant ». Objectif : 20 calculs en 1 minute.

- Site : https://jxdm-dmoreau.github.io/math-web/
- État des déploiements : https://github.com/jxdm-dmoreau/math-web/actions/workflows/deploiement.yml (chaque push sur `main` lance les tests puis publie ; la version en ligne s'affiche en bas à droite du site)
- En local : `python3 -m http.server 8000` puis http://localhost:8000 (ouvrir `index.html` en double-clic ne marche pas : les navigateurs bloquent les modules JavaScript en `file://`).
- Tests : `npm test` (Node 22+, aucune dépendance).
