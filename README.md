# Atelier crochet

Petite application web qui génère des patrons de crochet adaptés à la taille de la tête, au crochet et à l'échantillon de la personne qui crochète.

- Patrons : bonnet Link (Zelda) très long en brides, d'après un bonnet déjà réalisé, avec un bord en côtes au crochet ; bonnet rond classique, présentés en cartes sur l'accueil.
- Réglages en gros boutons : âge ou tour de tête, ajustement, longueur de la pointe, crochet (2,5 à 6 mm), échantillon (mailles et rangs pour 10 cm), pelote. Le nombre de mailles, de tours, la hauteur et la laine se recalculent aussitôt.
- Pas à pas : un tour par écran, avec la consigne expliquée en mots simples, un petit dessin qui montre où on en est, et un gros bouton « Tour fait ». L'écran reste allumé.
- Mes patrons : un patron de magazine ou de kit, transcrit par Claude à partir de photos, se colle dans « Importer un patron ». Il reste sur le téléphone. Les peluches en plusieurs pièces ont un sommaire, un pas à pas par pièce (pièces en double comptées), les tours en couleur avec une case à cocher par fil, et les étapes hors tours (yeux, rembourrage, montage) sur des écrans à part.
- Contrôles de taille : de temps en temps, le pas à pas demande de mesurer le tour ; si la tension diffère de l'échantillon, l'appli recalcule la suite sans toucher aux tours déjà faits. Un patron « Bonnet Link : reprise au tour 78 » corrige un bonnet commencé trop serré.
- Ouvrages en cours gardés sur l'appareil, patron complet consultable et copiable, page d'aide (abréviations, cercle magique, échantillon).
- S'installe sur le téléphone (appli PWA) et marche hors ligne.

## Adresse
https://tirashi.github.io/Patron-crochet/

## Publier
Réglages du dépôt → Pages → *Deploy from a branch* → branche `main`, dossier `/ (root)`.

## Fichiers
- `index.html` : toute l'application (calcul et interface), sans build ni dépendance.
- `sw.js` : service worker. Changer `VERSION` à chaque modification d'un fichier.
- `manifest.webmanifest`, `icone.svg`, `icone-192.png`, `icone-512.png` : installation sur le téléphone.
- `outils/verifications.js` : contrôle la logique des patrons (`node outils/verifications.js`).
- `outils/artefact.py` : fabrique la copie pour l'artefact claude.ai.
- `render-icones.js` : refabrique les deux PNG à partir de `icone.svg` (Playwright).

## Crédits
| Ressource | Créateur | Licence | Source |
|---|---|---|---|
| Police Nunito | Vernon Adams, Cyreal, Jacques Le Bailly | SIL Open Font License 1.1 | [Google Fonts](https://fonts.google.com/specimen/Nunito) |
| Police IBM Plex Mono | IBM (Mike Abbink, Bold Monday) | SIL Open Font License 1.1 | [Google Fonts](https://fonts.google.com/specimen/IBM+Plex+Mono) |

Les patrons sont calculés par l'application (aucun patron publié n'a été repris). « The Legend of Zelda » et Link appartiennent à Nintendo ; le bonnet n'en est qu'une évocation.

Le bonnet Link en brides suit la méthode partagée par **_orogoro_** en commentaire sous la vidéo de son bonnet (réseaux sociaux, décembre 2026) : 4 brides dans un cercle magique, 2 augmentations tous les 2 tours. Son bord tricoté est remplacé ici par un bord au crochet.
