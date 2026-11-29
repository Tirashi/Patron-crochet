# Atelier crochet — consignes pour Claude

## Le projet
Générateur de patrons de crochet en une seule page HTML, **sans build** (le fichier poussé est celui qui s'exécute). Dépôt `Tirashi/patron-crochet`, publié par GitHub Pages. Appli PWA (`manifest.webmanifest`, `sw.js`).

## Règles
- Répondre **en français**.
- Le calcul est dans le premier `<script>` de `index.html` (fonctions pures : `compute`, `genLink`, `genBeanie`, tables `HOOKS` et `AGES`) ; l'interface est dans le second. Pour ajouter un patron : une fonction génératrice qui renvoie `{lines, rounds, stitches}`, une entrée dans `PATTERNS`, et les textes de finitions et conseils dans `render()`.
- Quand on ajoute ou renomme un fichier : l'ajouter à `FILES` dans `sw.js` et changer `VERSION`.
- Vérifier le calcul avant de pousser : extraire le premier script et appeler `compute` sur quelques tailles (le fichier exporte `compute` quand `module` existe). Contrôles : nombre de mailles multiple de 6, dernier tour = taille voulue, mêmes tours que le patron de référence (bonnet Link, crochet 4 mm, 17 mailles / 19 rangs, 8 ans : 84 mailles, 61 tours).
- Développer sur la branche de travail ; ne pousser sur `main` que si l'utilisateur le demande.
- Messages de commit en français, écrits dans un fichier puis `git commit -F`.
- Les valeurs par crochet (`HOOKS`) et par âge (`AGES`) sont des **estimations** : le dire dans l'interface, l'échantillon mesuré par la personne prime.
