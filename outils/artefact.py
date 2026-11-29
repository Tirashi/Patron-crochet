#!/usr/bin/env python3
"""Fabrique la copie de index.html pour l'artefact claude.ai.

Usage : python3 outils/artefact.py CHEMIN_DE_SORTIE.html
L'artefact ajoute lui-même <!doctype>, <head> et <body> : on les retire, avec
le manifeste, les icônes et l'enregistrement du service worker (inutiles là-bas).
"""
import re, sys, pathlib

racine = pathlib.Path(__file__).resolve().parent.parent
s = (racine / "index.html").read_text(encoding="utf-8")

debut = s.index("<title>")
titre = s[debut:s.index("</title>") + 8]
liens = s[s.index('<link rel="stylesheet"'):s.index("<style>")]
corps = s[s.index("<style>"):]
corps = corps.replace("</style>\n</head>\n<body>\n", "</style>\n", 1)
corps = re.sub(r'<script>\s*if\("serviceWorker" in navigator\).*?</script>\s*', "", corps, flags=re.S)
corps = re.sub(r"\s*</body>\s*</html>\s*$", "\n", corps)
sortie = titre + '\n<meta name="claude:viewport-fit-sides" content="cover">\n' + liens + corps
for interdit in ("<!doctype", "<html", "<head>", "<body>", "manifest.webmanifest", "sw.js"):
    if interdit in sortie:
        sys.exit(f"Reste « {interdit} » dans la copie : vérifier outils/artefact.py")
pathlib.Path(sys.argv[1]).write_text(sortie, encoding="utf-8")
print("Copie écrite :", sys.argv[1])
