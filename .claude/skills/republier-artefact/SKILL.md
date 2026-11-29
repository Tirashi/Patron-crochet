---
name: republier-artefact
description: Republier l'artefact claude.ai de l'Atelier crochet au même lien après une modification de index.html.
---

# Republier l'artefact

Lien de l'artefact : **https://claude.ai/artifact/FYpZwp5Uqo8omMi7FoMwE5**

1. Fabriquer la copie (sans doctype, head, manifeste ni service worker) dans le dossier de travail temporaire de la session :
   ```
   python3 outils/artefact.py <scratchpad>/crochet.html
   ```
2. Publier avec l'outil Artifact en passant `url` = le lien ci-dessus et `file_path` = la copie. Dans une nouvelle conversation, le lire d'abord (`action: "read"`) : une publication sur un artefact non lu est refusée.
3. Ne pas passer `icon` (il garde le sien). Donner le lien à l'utilisateur.

Si le lien ne marche plus, demander à l'utilisateur avant d'en créer un nouveau, puis mettre à jour ce fichier et `CLAUDE.md`.
