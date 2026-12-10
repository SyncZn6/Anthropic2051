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

## v0.6 (2026-12-10)
- Images de fond Energy, Engineering, Health, Sports (assets/img/<clé>.jpg) ; Sports remplace le cycliste.
- Header : une seule barre pleine largeur. Textes calés sur la grille (hero à hauteur de cases entières, marge de 22px commune). Valeurs : description fixe sous le numéro, plus de rebond au survol.

## v0.5 (2026-12-10)
- Header refait : 3 blocs calés sur la grille (nav numérotée, astérisque, modèle + heure) qui prennent la teinte du fond (verre clair sur photo, papier sur clair, noir sur noir).
- Curseur : point orange en permanence, il s'anime en logo au clic.
- Scroll plus réactif (Lenis 0.65 s), transitions de page plus rapides, animations en points en pause hors écran.
- Valeurs : toutes visibles à l'arrivée, sélection au survol.
- Pages filiales : boutons carrés. Pour changer l'image d'une filiale, déposer `assets/img/<clé>.jpg` (build, energy, sports, engineering, space, bank, mobility, health) puis relancer `python3 _generateur/build.py`.
- Sauvegardes : `../anthropic_site_sauvegardes/` (V3_de_Thomas = état avant cette version).

## v0.7 (2026-12-10)
- Boutons sans carré noir (cadre fin, flèche dans le texte, remplissage au survol).
- Cartes filiales moins hautes ; image d'Energy décalée (object-position 63 %) pour centrer l'éolienne.
- Logo à côté de « Claude Oracle 6.2 » : battement doux (animation beat, 2,6 s), coupé si prefers-reduced-motion.
- Section Oracle : 5 cases de haut, texte plus large.
- Stanza intégré : stanza/index.html (copie faite par `python3 _generateur/stanza_sync.py` depuis anthropic_build/stanza_v3/, original intact, lien « ← Anthropic Build » ajouté dans la copie). Liens depuis la page Build, le bouton « Ouvrir Stanza » et le pied de page. Pour reprendre une nouvelle version de Stanza, relancer le script.

## v0.7.1 : vidéo de la section Histoire
- Accueil, section Histoire : vidéo carrée sous le titre (autoplay, muted, loop, playsinline, poster).
- Chemin unique dans `_generateur/build.py` : HISTOIRE_VIDEO = assets/video/histoire.mp4 (+ HISTOIRE_POSTER). Pour utiliser MOTION_1 : écraser assets/video/histoire.mp4 (mp4 H.264, idéalement < 10 Mo, carré de préférence ; recadrée en carré sinon) et, si possible, assets/video/histoire-poster.jpg. Aucun code à changer. Depuis v0.7.2 c’est MOTION_1 de Thomas (16:9, 14 s, converti en mp4 1280 px, 0,4 Mo).
- Compression conseillée sur Mac : ffmpeg -i MOTION_1.mov -an -vf scale=1080:-2 -c:v libx264 -crf 26 -pix_fmt yuv420p -movflags +faststart histoire.mp4

## v0.7.3 : Histoire en fond noir, vidéo grande
- MOTION_1 a un fond transparent : source principale = assets/video/histoire.webm (VP9 + alpha, original de Thomas), repli assets/video/histoire.mp4 (fond #0B0B0B incrusté). Constantes HISTOIRE_WEBM / HISTOIRE_VIDEO dans build.py.
- Section Histoire en fond noir (classe dark), vidéo pleine largeur sous la frise.

## v0.7.4
- Hero : hauteur arrondie à la case supérieure (Math.ceil dans site.js), jamais plus court que la fenêtre (plus de bande blanche).
- Oracle : espacement fixe sous la ligne orange (le marge proportionnelle au titre est supprimée).
- Logo « Claude Oracle 6.2 » : battement régulier (1,6 s, ease-in-out, sans pause).

## v0.7.5 : hero toujours plus haut que la fenêtre
- Cause trouvée : le hero n'était recalculé qu'au changement de LARGEUR de fenêtre. Un changement de hauteur (plein écran, barre d'outils, redimensionnement) laissait un hero trop court, d'où la bande claire.
- Correctifs : recalcul aussi quand la hauteur augmente (site.js), min-height max(620px,100dvh) en CSS en filet de sécurité, fond sombre sous le hero.
- Vérifié : 1440×830 @2x, 1512×982 @2x, 1920×1080, 1440×900, avec agrandissement/réduction de la fenêtre après chargement.

## v0.7.6
- Nouveau fond Build (fond_build_V2.png de Thomas) : assets/img/villa.jpg remplacé (2400 px, JPEG q88). Il sert à l'accueil, à Build et aux filiales sans image dédiée (Space, Bank, Mobility). Ombre légère sur le texte de droite du hero pour le ciel clair.

## v0.7.7
- Filet orange retiré en haut et en bas de la bande noire des animations (élément .rail supprimé du générateur, 8 pages filiales). Points et interaction souris inchangés.

## v0.7.8
- Oracle : bloc centré verticalement dans la section.
- Histoire : la photo Build (villa.jpg) est derrière l'animation du logo (voile noir 42 %). La vidéo webm est transparente ; le repli mp4 (Safari) a son propre fond noir et masquerait la photo.

## v0.7.9
- Oracle : bloc redescendu à mi-chemin (≈ 90 px plus bas que v0.7.8).
- Histoire : photo derrière l'animation retirée. Pour la remettre : ajouter la classe "photo" à <figure class="tvid"> dans build.py (la règle .tvid.photo et assets/img/villa.jpg restent en place).

## v0.7.10 : favicon
- Favicon = astérisque orange du logo (assets/logos/ETOILE_PLEINE.svg, mêmes tracés), fond transparent. Ajouts : favicon.ico, paramètre ?v=2 sur tous les liens (force le rafraîchissement), même favicon sur la page Stanza (le script stanza_sync.py remplace celui de l'app d'origine). Chemins relatifs vérifiés sur accueil, filiales, stanza.
- Si l'onglet n'affiche rien : les navigateurs (Safari surtout) n'affichent pas toujours le favicon des fichiers ouverts en local ; fermer l'onglet, vider le cache (Cmd+Maj+R) ou ouvrir via un petit serveur (python3 -m http.server).

## v0.7.11
- Valeurs : fenêtre des gros chiffres réduite (clip-path) pour ne plus mordre sur le texte ; largeur des chiffres + .12em (le 05 n'est plus coupé à droite) ; description sous le chiffre animée mot à mot comme les titres du site, rejouée à chaque changement de valeur (hauteur fixe conservée).
- Header : barre orange unique (.hbar) qui glisse (position + largeur) sous le lien de la section lue, cachée en haut de page. Les anciennes barres par lien (::after) sont supprimées.

## v0.7.12
- Fonds Space, Bank, Mobility (assets/img/<clé>.jpg, fournis par Thomas, 1586 px) : les 8 filiales ont leur image (Build = villa.jpg / fond_build_V2). Voile dégradé léger en bas des héros pour la lisibilité.
- Logo « Claude Oracle 6.2 » : les rayons se rétractent vers le centre jusqu'à un point puis repoussent (clip-path circle, 2,8 s, boucle sans pause).

## v0.7.13
- Fond de l'accueil = fond_group.png (assets/img/group.jpg, arche de pierre). La villa (fond_build_V2) reste sur la page Build. Constante : l'image du hero d'accueil est dans build.py (index()).

## v0.7.14
- L'astérisque de la ligne « Disponible pour les huit filiales · version 6.2 » (Oracle) reprend l'animation point/astérisque du header : mêmes keyframes `morph` partagés (sélecteur `.hinfo .hs,.tagline .tg`). Favicon et astérisque centrale du header restent fixes.

## v0.8 : filiale Sports développée (reprise de l'ancienne version filiale_sport.html)
- 4 pages : filiales/sports.html (hero Sports inchangé + section « Choisir un sport » : 23 sports, sélection, recherche), football.html (catalogue des matchs), football-psg-real-madrid.html (lecteur du match, statistiques, terrain 3D en points), sports-espace.html (espace personnel : tableau de bord, adhérer avec carte des régions et clubs, licences, profil).
- Sources des pages dans _generateur/sports/*.html (fragments), habillage (head, header, footer) par build.py. CSS : assets/css/sports.css, JS : assets/js/sports.js, images : assets/img/sports/ (23) et assets/img/football/ (matchs + 8 blasons).
- Adaptations V3 : header unique avec liens Sports / Football / Espace personnel / Adhérer (page courante soulignée), boutons carrés (lecteur du match inclus), plus de clignotement (points « en direct » fixes), filet orange du bloc noir du match retiré, grilles de vignettes gérées par site.js (data-local, data-soft), sélecteur [data-cx] du catalogue corrigé (collision avec les marques du hero).
- Non repris : le menu « Mes licences » du header (accessible par l'onglet de l'espace personnel).

## v0.8.1 (2026-12-10) — retouches Sports
- Header principal du site conservé sur les pages Sports ; navigation Sports (Sports / Football / Espace personnel / Adhérer) en sous-barre fine collante.
- Intro de sports.html : bloc « Mon espace » de l'ancienne version (adhérer, licence, mes licences) à la place des services + bouton.
- Catalogue football : blasons et score centrés dans le rectangle.
- Page match : barre de score resserrée ; tout le bas (stats clés, statistiques, graphiques, analyse) en clair sur toute la largeur, seul le terrain 3D reste sur noir.
- Nouvelle phrase Sports : « Chaque effort mieux compris. » + description (accueil et page filiale) dans build.py.

## v0.9 (2026-12-10) : chatbot « Oracle » repris de l'ancienne version (dossier BOT_SITE)
- Repris uniquement : assets/js/chat.js (base de réponses préécrites, ~100 sujets, ouverture/fermeture en carrés, voix), assets/css/chat.css, assets/audio/oracle/ (336 MP3, une voix par phrase, nommés par hash du texte). Rien d'autre de l'ancien site.
- Intégré par le générateur : head() charge chat.css, footer() charge chat.js, donc toutes les pages générées (accueil, 8 filiales, 3 pages Sports). Pas sur stanza/index.html (autre application).
- Adapté au V3 : bouton carré en verre sombre avec l'astérisque orange qui bat (1,6 s) au lieu de tourner, curseur de saisie fixe (plus de clignotement), pied « Propulsé par Claude Oracle 6.2 · Démo fictive », panneau plein écran en largeur sur mobile.
- Hors ligne : aucun appel réseau, aucune clé. Si une phrase n'a pas de MP3 (heure, date, textes ajoutés), la voix du navigateur la lit. Les MP3 correspondent au texte exact : modifier une réponse oblige à régénérer son MP3 (sinon voix du navigateur).
- Sauvegarde avant : ../anthropic_site_sauvegardes/v0.8.4/
