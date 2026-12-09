# Anthropic 2051 · site du groupe (concept fictif)

Exercice scolaire : le site web du groupe Anthropic imaginé en 2051. Concept fictif, non affilié à Anthropic.
À ouvrir localement : double-cliquer sur `index.html` (aucun serveur nécessaire).

- `index.html` : accueil (héros villa + grille floutée, groupe, 8 filiales, principes, chiffres, histoire, footer)
- `filiales/*.html` : une page par filiale, même structure pour toutes : héros image + grille, explication, fond noir avec l'animation en points (réagit à la souris : les points fuient le curseur, un clic lance une onde), footer. Les filiales sans image utilisent la villa en attendant (clé `img` dans build.py).
- v0.1 et v0.2 sauvegardées dans `../anthropic_site_sauvegardes/`
- `assets/css/site.css`, `assets/js/site.js` : styles, grille floutée animée, champs de points procéduraux, menu
- `assets/fonts/` : Anthropic Sans / Serif réparées (la dernière entrée de la table `loca` des fichiers fournis était fausse, les navigateurs les refusaient) + versions woff2 utilisées par le site
- `_generateur/build.py` : tout le texte des pages est ici ; modifier puis lancer `python3 _generateur/build.py`
- `captures/` : captures d'écran 1440×900 et mobile

Palette par filiale (Build #FFE600, Energy #9DFF00, Sports #FF0040, Engineering #FF5F00, Space #7A00FF, Bank #0000FF, Mobility #00E5FF, Health #FF2FD0) gardée pour plus tard : pour l'instant tout est en orange #FF6D05 comme les logos.
