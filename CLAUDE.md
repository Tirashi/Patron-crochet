# Atelier crochet — consignes pour Claude

## Le projet
- Dépôt GitHub : **Tirashi/Patron-crochet** (P majuscule : l'adresse du site en tient compte). Site publié par GitHub Pages depuis `main` : **https://tirashi.github.io/Patron-crochet/** (installable en appli PWA sur Android).
- Générateur de patrons de crochet en HTML **sans build** : le fichier poussé est celui qui s'exécute. Pas de npm, pas de modules ES ; si l'appli grossit, la répartir en **scripts classiques** (`<script src>`).
- `index.html` contient tout : le **premier `<script>`** est la logique pure (tables `HOOKS` et `AGES`, `compute`, `genLink`, `genBeanie`, registre `PATTERNS`, `expand` = un élément par tour, `explain` = consigne en mots simples ; patrons importés : `lirePatron` (lecture et contrôle des mailles), `compter`, `segments` (un tour découpé par fil), `enMots`, `pasPiece`) ; le second est l'interface. Vues par l'ancre : `#` accueil, `#patron-<id>` réglages, `#projet-<id>` pas à pas d'un bonnet, `#importer`, `#mon-<id>` sommaire d'un patron importé, `#piece-<ouvrage>-<n>` pas à pas d'une pièce, `#en-cours`, `#aide` ; feuille « Patron » ou « Notice » par le bouton du haut.
- Interface (maquette 1 validée le 29/11) : **accueil de la direction C** (cartes des patrons, ouvrage en cours, barre du bas) et **pas à pas de la direction A** (réglages en gros boutons, un tour par écran, écran gardé allumé). Thème clair vert sauge, thème sombre vert forêt et or ; Nunito et IBM Plex Mono.
- **Ajouter un patron** : une fonction génératrice qui renvoie `{lines, rounds, stitches}` (chaque ligne : `{t, x, n, sec?, inc?, fin?}`), une entrée dans `PATTERNS` (avec `vue` pour le petit dessin du pas à pas), un cas dans `compute`, une carte dans `CARDS`, les finitions dans `finitionsListe`, un dessin dans `svgVue` / `texteVue` ; un contrôle dans `outils/verifications.js`.
- Service worker `sw.js` : quand on ajoute ou renomme un fichier, l'ajouter à `FILES` ; à **chaque** modification d'un fichier servi, changer `VERSION` (`crochet-v7` au moment d'écrire ces lignes).
- Icônes : `icone.svg` est la source ; `node render-icones.js` refabrique `icone-192.png` et `icone-512.png` (Playwright).
- Mémoire de l'appareil : `localStorage`, clés `crochet-reglages` (derniers réglages) et `crochet-projets` (ouvrages : `{id, reg, etape, maj}` ; `etape` 0 = préparation, 1 à R = tours, R+1 = finitions ; « J'ai fini » retire l'ouvrage de la liste, demande de l'utilisateur du 29/11). `crochet-mes-patrons` (patrons importés : `{id, texte, maj}`, seul le texte est gardé) ; `crochet-photo-<id>` (photo d'un patron importé, JPEG réduit à 640 px en data URL, environ 50 Ko ; pas dans la sauvegarde texte) ; un ouvrage importé est `{id, imp, avance: [étapes faites par pièce], coches: [parties cochées du tour], maj}`, enregistré au premier pas. `crochet-avancement` (version 1) n'est plus lu. Changer la forme de ces données = prévoir la lecture des anciennes (`propre()` nettoie les réglages).

## Règles de travail
- Répondre **en français**.
- **Direction artistique** : celle de la maquette 1 (voir plus haut). Pas de rétro imposé.
- **Maquette d'abord** (règle reprise de la Ludothèque) : avant une refonte de l'interface ou un nouveau type d'écran, faire une petite maquette (artefact, 2 ou 3 directions sur un écran de téléphone, dans `maquettes/`) et **attendre la validation** de l'utilisateur. Un nouveau patron dans l'interface existante n'en a pas besoin.
- **Justesse des patrons** : chaque patron est vérifié par le calcul (nombre de mailles de chaque tour, multiple de 6 pour les spirales, dernier tour = taille visée). Les valeurs par crochet (`HOOKS`) et par âge (`AGES`) sont des **estimations** : l'interface le dit, l'échantillon mesuré par la personne prime. Ne jamais présenter un patron comme essayé au crochet s'il ne l'a pas été.
- Développer et pousser **uniquement sur la branche de travail** de la session. Ne pousser sur `main` **que quand l'utilisateur dit « mets à jour main »**, en avance rapide uniquement (skill `mettre-a-jour-main`).
- Messages de commit en français, écrits dans un fichier puis `git commit -F`.
- Après chaque modification de l'appli, **republier l'artefact au même lien** (skill `republier-artefact`) et donner le lien : https://claude.ai/artifact/FYpZwp5Uqo8omMi7FoMwE5
- Tests : `node outils/verifications.js` avant chaque push (rapide, sans navigateur). Pas de CI pour l'instant. Capture Playwright seulement quand c'est utile (Chromium est préinstallé : `require('playwright')`, sans `playwright install`).
- **Sécurité** : aucune clé, aucun mot de passe, aucune donnée personnelle dans le dépôt.
- **Patrons d'autrui** : un patron de livre, de magazine ou de kit n'est jamais mis dans le dépôt ni sur le site public (le site est public même si une seule personne l'utilise). Il passe par l'import privé : Claude transcrit les photos, vérifie les comptes, et donne un texte que l'utilisatrice colle dans l'appli.
- **Crédits** : toute ressource venue d'ailleurs (polices, images, patrons dont on s'inspire, bibliothèques) est citée **dès qu'on l'ajoute** dans la section « Crédits » du `README.md` : nom, créateur, licence, lien vers l'endroit où on l'a prise.
- Accessibilité : « pas pour le moment » (décision reprise de la Ludothèque).
- **Économie de tokens** : on peut rester dans la même conversation en compactant le contexte (`/compact`) ; demandes précises ; peu de captures ; pas de sous-agents ; lire les fichiers par morceaux. Choix du modèle :
  | Chantier | Modèle |
  |---|---|
  | Retouche, texte, doc, petite correction | Sonnet |
  | Nouveau patron dans l'appli existante, maquette | Sonnet (Opus pour une décision importante) |
  | Nouvelle fonctionnalité bien définie (schémas, mode imprimable, plusieurs pièces) | opusplan |
  | Refonte de la logique des patrons | Opus |
- Forfait : limite hebdomadaire remise à zéro le mercredi à 19 h ; petits chantiers plutôt en fin de semaine.

## Tenir la documentation à jour
À chaque chantier, quand c'est pertinent : `CLAUDE.md` (nouvelle règle, version du cache, une ligne dans « En cours »), `README.md` (description pour les utilisateurs, crédits), `IDEES.md` (idées de patrons et de fonctions, ✅ quand c'est fait, ❌ et la raison quand c'est abandonné : ne rien effacer).

## Leçons apprises
- L'adresse GitHub Pages distingue les majuscules : `Patron-crochet`, pas `patron-crochet` (404 le 29/11).
- Une feuille de style qui met `display` sur un élément annule l'attribut `hidden` : garder `[hidden]{display:none!important}` (la barre du bas cachait le bouton « Tour fait », 29/11).
- Les polices viennent de Google Fonts : hors ligne, l'appli s'affiche avec les polices de secours, le calcul n'en dépend pas.
- Le site GitHub Pages n'est pas joignable depuis l'environnement de Claude (proxy 403) : vérifier le déploiement avec `mcp__github__actions_list` (run « pages build and deployment »), puis demander un essai sur le téléphone.
- Patron de référence (contrôlé par `outils/verifications.js`) : bonnet Link, crochet 4 mm, 17 mailles et 19 rangs pour 10 cm, 8 ans → 84 mailles, 61 tours, environ 130 m.

## En cours / à vérifier
- **Version 1** (29/11) : bonnet Link et bonnet rond, en ligne ; à essayer sur le téléphone (affichage, installation, hors ligne). Prochaines idées dans [`IDEES.md`](IDEES.md).
- **Nouvelle interface** (29/11) : [maquette 1](https://claude.ai/artifact/P9hP5qLtUBiyEPbskhCbE5) (`maquettes/maquette-1-interface.html`), accueil de C et pas à pas de A choisis et programmés ; à essayer sur le téléphone. Le schéma en symboles de la direction B reste une idée (`IDEES.md`).
- **Patrons importés et peluches en pièces** (29/11) : [maquette 2](https://claude.ai/artifact/Jn6iAXaRwHLAuqY2QkcCw2), direction **A** (tour entier) avec une **case à cocher par fil**, programmée ; essayée de bout en bout avec un kit renard (84 tours) ; à essayer sur le téléphone. Exemple : un kit du commerce, **jamais dans le dépôt** (droits d'auteur) : la maquette 2 n'est pas dans `maquettes/`, les patrons importés vivent dans le `localStorage` du téléphone. Format du texte : `PATRON <nom>`, `taille`, `source`, `fils a, b`, `PIÈCE <nom> [×2]`, `fil <couleur>` (fil de départ), `T<n>[-<m>] : … [<mailles>]` (changement de fil dans la consigne : `fil <couleur> :`, parties séparées par `;`), `ÉTAPE …` (consigne hors tour), `MONTAGE`. Transcrire **la notice française** quand il y en a une, vérifier les comptes (`lirePatron`) avant de donner le texte, signaler les coquilles de la notice. **Pour l'envoyer** (Messenger refuse les longs textes et les `.txt`) : un **lien de partage** `https://tirashi.github.io/Patron-crochet/#import=<code>`, où le code est le texte compressé : `node -e 'const z=require("zlib"),fs=require("fs");console.log(z.deflateRawSync(fs.readFileSync(process.argv[1]),{level:9}).toString("base64url"))' patron.txt` (environ 2 500 caractères pour 84 tours). Le patron voyage dans le lien (l'ancre n'est jamais envoyée au serveur), il n'est pas publié ; l'appli l'ouvre dans « Importer ». Le fichier `.txt` reste possible (bouton « Choisir un fichier »).
- **Photos des patrons importés** (29/11) : bouton « Ajouter une photo » sur le sommaire (appareil photo ou galerie), photo sur la carte de l'accueil ; sur le téléphone seulement. **Bibliothèque familiale** (Supabase, code familial de la Ludothèque, patrons et photos partagés entre les téléphones) : proposée, **mise de côté** le 29/11 (l'utilisateur ne veut pas de script SQL pour le moment).
