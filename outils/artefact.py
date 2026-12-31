#!/usr/bin/env python3
"""Fabrique la copie de index.html pour l'artefact claude.ai.

Usage : python3 outils/artefact.py CHEMIN_DE_SORTIE.html
La copie est une page complète (<!DOCTYPE html>), sans manifeste, icônes ni
service worker (inutiles et refusés dans un artefact), avec la balise
claude:search que demande le serveur des artefacts.
"""
import re, sys, pathlib

racine = pathlib.Path(__file__).resolve().parent.parent
s = (racine / "index.html").read_text(encoding="utf-8")

s = re.sub(r'\s*<link rel="(manifest|icon|apple-touch-icon)"[^>]*>', "", s)
s = re.sub(r'<script>\s*if\("serviceWorker" in navigator\).*?</script>\s*', "", s, flags=re.S)
recherche = ('<meta name="claude:search" content="Générateur de patrons de crochet en français : '
             'bonnets calculés à la taille de la tête, au crochet et à l\'échantillon, patrons importés '
             'et peluches en pièces, guidés tour par tour avec cases à cocher et contrôles de taille. '
             'Interface de téléphone verte, claire ou sombre.">')
s = s.replace("</title>", "</title>\n" + recherche, 1)
for interdit in ("manifest.webmanifest", "serviceWorker"):
    if interdit in s:
        sys.exit(f"Reste « {interdit} » dans la copie : vérifier outils/artefact.py")
if not s.lstrip().lower().startswith("<!doctype html>"):
    sys.exit("La copie doit commencer par <!DOCTYPE html>")
pathlib.Path(sys.argv[1]).write_text(s, encoding="utf-8")
print("Copie écrite :", sys.argv[1])
