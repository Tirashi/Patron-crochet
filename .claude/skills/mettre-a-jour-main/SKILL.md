---
name: mettre-a-jour-main
description: Mettre à jour la branche main du dépôt Tirashi/Patron-crochet quand l'utilisateur dit « mets à jour main » (vérifications, avance rapide seulement, déploiement GitHub Pages).
---

# Mettre à jour main

Seulement quand l'utilisateur le demande (« mets à jour main », « mets sur main »).

1. Tout est commité et poussé sur la branche de travail (`git status` propre).
2. `node outils/verifications.js` doit finir par « Tout est bon. ». Sinon, corriger d'abord.
3. Avance rapide uniquement :
   ```
   git fetch --depth=50 origin main:refs/remotes/origin/main && git merge-base --is-ancestor origin/main HEAD && git push origin HEAD:main
   ```
   **Vérifier ensuite** `git ls-remote origin main` (même empreinte que `HEAD`) : un `merge-base` qui échoue passe inaperçu dans une chaîne de commandes.
   Si `merge-base` échoue, main a avancé : fusionner `origin/main` dans la branche de travail, revérifier, pousser la branche, puis recommencer. Jamais de `--force` sur main.
4. Regarder le déploiement : `mcp__github__actions_list` (`list_workflow_runs`) sur Tirashi/Patron-crochet, run « pages build and deployment » du nouveau commit, conclusion `success`. Le site n'est pas joignable depuis l'environnement de Claude : demander un essai sur le téléphone (https://tirashi.github.io/Patron-crochet/ ; le service worker peut servir l'ancienne version une fois, recharger).
5. Dire à l'utilisateur ce qui part sur main (commits `ancien..nouveau`) et ce qui n'a pas été vérifié.
