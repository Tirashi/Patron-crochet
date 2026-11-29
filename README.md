# Atelier crochet

Petite application web qui génère des patrons de crochet adaptés à la taille de la tête, au crochet et à l'échantillon de la personne qui crochète.

- Patrons : bonnet Link (Zelda) et bonnet rond classique.
- Réglages : âge ou tour de tête, ajustement, longueur de la pointe, crochet (2,5 à 6 mm), échantillon (mailles et rangs pour 10 cm), pelote.
- Résultat : nombre de mailles, tours, hauteur, laine nécessaire, patron tour par tour avec cases à cocher (avancement gardé sur l'appareil), bouton pour copier le patron.
- S'installe sur le téléphone (appli PWA) et marche hors ligne.

## Publier
Réglages du dépôt → Pages → *Deploy from a branch* → branche `main`, dossier `/ (root)`.

## Fichiers
- `index.html` : toute l'application (calcul et interface), sans build ni dépendance.
- `sw.js` : service worker. Changer `VERSION` à chaque modification d'un fichier.
- `manifest.webmanifest`, `icone.svg`, `icone-192.png`, `icone-512.png` : installation sur le téléphone.
- `render-icones.js` : refabrique les deux PNG à partir de `icone.svg` (Playwright).
