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

## v0.10 (2026-12-10) — filiale Space développée
- Hub (filiales/space.html) : flotte de 4 lanceurs ARC interactive (silhouettes à l'échelle, fiche, charges utiles), 4 branches, aéronefs Stratos (Paris–Tokyo), compte à rebours du prochain lancement.
- Constellation (space-orbite.html) : Terre en points + 4 212 satellites (échantillon 1/10), 5 familles activables, vraies périodes orbitales, vitesse du temps, clic = fiche.
- Mission (space-mission.html) : configurateur destination / charge / date → lanceur, coût, durée, delta-v, trajectoire animée, réservation (localStorage).
- Sources : _generateur/space/*.html, assets/css/space.css, assets/js/space.js. Tout est fictif.

## v0.11 (2026-12-10) — filiale Mobility développée
- Hub (filiales/mobility.html) : 9 compagnies fictives, une par mode (Zénith Air, Hyperline, Vectra Rail, Alizé Bus, Hélios Cab, Libelle, Metrolia, Vélia, Marée), tableau des départs animé, accès et « Mes réservations ».
- Trajet (mobility-trajet.html) : 26 villes, comparaison de tous les modes (durée porte à porte, prix, CO₂), tri, classe, voyageurs, carte, réservation avec billet.
- En ville (mobility-ville.html) : plan avec fleuve et ponts, deux clics, offres taxi / bus / métro / vélo / bateau / aérotaxi, véhicule animé.
- Sources : _generateur/mobility/*.html, assets/css/mobility.css (+ space.css), assets/js/mobility.js. Réservations dans localStorage (clé mb-trips).

## v0.12 (2026-12-10) — animations Mobility et icônes Mobility / Space
- Icônes : nouveau jeu commun au trait (assets/js/icons.js, grille 48, trait 1,5, angles vifs, un détail orange par icône). Elles se dessinent trait par trait à l'apparition et au survol. Mobility : 9 compagnies, accès (trajet, ville, billet, fret), tableau des départs, offres. Space : branches (lanceur, constellation, Stratos, Lune), destinations et charges de Mission, familles de la Constellation. Styles en fin de space.css.
- Compagnies : sélecteur noir qui glisse, nom en lettres qui montent, chiffres qui comptent, défilement automatique (barre orange) qui s'arrête dès qu'on choisit ; bandeau horizontal sur mobile.
- Départs : horloge simulée, caractères à palettes, retards, barre d'embarquement, départs qui se replient et nouveaux qui arrivent.
- Trajet : caméra qui voyage entre deux trajets, tracé progressif, véhicule avec étiquette d'icône et traînée, liste en cascade et tri qui glisse, prix qui comptent.
- En ville : îlots en vague, fleuve qui coule, trafic sur les rues et les ponts, curseur qui s'aimante aux croisements, véhicule qui vient chercher puis suit le trajet (aérotaxi en ligne droite).
- Respect de « réduire les animations ». Sauvegarde v0.11 dans ../anthropic_site_sauvegardes/v0.11/.

## v0.13 à v0.16 (2026-12-10) : Health, Bank, Energy, Engineering développées comme Space et Mobility
- Chaque filiale : hub (hero conservé, sous-barre, sélecteur de 7 maisons, tableau en direct animé, 4 accès, « Mes … » en localStorage) + 2 pages d'outils (formulaire en haut, résultats à gauche, visualisation canvas à droite).
- Health : filiales/health.html, health-rdv.html (agenda mondial, créneaux, plan, réservation), health-suivi.html (jumeau de santé : cœur, tension, âge biologique, ECG animé).
- Bank : bank.html, bank-simulateur.html (3 offres de crédit, décision expliquée, courbe d'amortissement), bank-epargne.html (projection avec fourchette, 4 supports).
- Energy : energy.html, energy-reseau.html (réseau en direct sur 24 h, 4 zones, météo, stockage), energy-offre.html (configurateur de toit avec flux de particules).
- Engineering : engineering.html, engineering-puces.html (atelier de puces : plan de masse animé), engineering-modeles.html (Lagos / Oracle : résultats, réponse en direct, réseau de neurones).
- Sources : _generateur/fil.py (hubs, formulaires, textes), assets/js/kit.js (composants communs), health.js / bank.js / energy.js / engineering.js, assets/css/fil.css (+ space.css et mobility.css). 14 nouvelles icônes au trait dans assets/js/icons.js.
- Curseur : lissage supprimé (retard), le point est posé directement à la position de la souris (site.js, site.css).
- Une passe dédiée aux animations et aux icônes est prévue après.

## v0.17 (2026-12-10) — passe icônes et animations Health, Bank, Energy, Engineering
- 33 icônes redessinées dans `assets/js/icons.js` (même grille 48, trait 1,5, un accent orange), mêmes noms.
- `kit.js` : nouveaux outils de canvas `K.follow`, `K.morph`, `K.dots`, `K.tx` (police du site), `K.icoImg`, `K.tag`.
- Health : carte des praticiens (rues, rivière, trajet tracé, survol depuis la liste) ; moniteur de suivi à balayage (ECG, SpO₂, respiration).
- Bank : échéancier en colonnes de carrés capital / intérêts avec lecture au survol ; épargne avec fourchette hachurée, tracé progressif et réticule.
- Energy : courbes de production empilées qui se transforment selon zone et météo, course du soleil et de la lune, fiche de lecture au survol ; toit en cycle jour/nuit (panneaux éclairés, batterie qui se charge et se vide, voiture, flux d'énergie).
- Engineering : puce avec piles HBM, bus et paquets, tuiles qui apparaissent en vague, champ de chaleur mobile et survol par tuile ; réseau de neurones couche par couche, impulsions, mots qui sortent (plus rapide pendant la génération).
- Sauvegarde de l'état précédent : `anthropic_site_sauvegardes/v0.16/`.

## v0.18 (2026-12-11) : vidéo de présentation Stanza
- Page Build : section plein écran (100 svh, bouton « Plein écran » + Fullscreen API) avec MOTION_BUILD_V1 (assets/video/stanza.mp4, 1280 px, 5,8 Mo, sans son, poster stanza-poster.jpg). Constantes STANZA_VIDEO / STANZA_POSTER dans build.py. Mobile : vidéo 16:9 entière, non rognée.
- Sports (repris de l'ancienne version, dossier `Downloads/sport`) : chaque sport a sa page (22 pages catalogue + 22 pages match `<sport>-match.html`, plus football), cartes de `sports.html` qui y mènent, sous-barre Sports adaptée à la page courante, index de recherche (`assets/js/sports-index.js`), terrain 3D (`sports3d.js`), logos/drapeaux (`assets/img/sports/logos/`). Générateurs : `_generateur/sports_gen.py` (à lancer après `build.py`), `sports_charts.py`, `sports_entities.py`, `fetch_assets.py` (réseau, déjà exécuté). Horloge « 33:SS » du match conservée. Barres de 60 cases corrigées sur mobile.
- Transition de page reprise de l'ancienne version (carrés alignés sur la grille de la page, attente du chargement des polices/images, aucune coupure) mais plus rapide : départ 330 ms (avant 510), arrivée 380 ms (avant 700).
- Retouches v0.18 : vidéo Stanza réencodée en 1920×1080 (crf 22, 20 Mo) car la version 1280 px était trop floue ; astérisque du chat (lanceur + en-tête du panneau) = animation « morph » du logo qui respire (keyframes partagés avec le header).

## v0.19 (2026-12-11) : filiales plus calmes (Space, Mobility, Health, Bank, Energy, Engineering)
- Nouvelle feuille `assets/css/calm.css`, chargée en dernier par `head()` (build.py) sur toutes les pages qui chargent space.css : filets noirs de tête de section supprimés, caractéristiques sans quadrillage, accès en panneaux teintés, segments et champs en fonds légers au lieu de cadres, filets des sections noires presque invisibles. Ne restent que les traits doux entre les lignes des listes. Sports et Build ne sont pas touchées.
- Space : les lanceurs ARC sont une liste numérotée (01 ARC-1 · micro-lanceur…) sous les silhouettes, ligne active en noir, fiche à droite (comme la liste de compagnies de Mobility et des maisons de Health/Bank/Energy/Engineering).
- Chat : au survol, l'astérisque du lanceur reste sur le logo ouvert (pas de respiration).

## v0.20 (2026-12-11) : corrections des filiales (calm.css)
- Hubs (liste + fiche) : un seul rectangle (cadre doux), la liste s'étire sur toute la hauteur (--co-h, 670 px) et le bouton de la fiche (« Ouvrir un dossier »…) est calé en bas, au niveau de la dernière ligne. Mobile : bandeau horizontal d'origine.
- Les 4 accès (« Simuler un crédit »…) retrouvent les filets comme les cartes de filiales de l'accueil (panneaux teintés supprimés).
- Pages d'outils : plus de moitié claire / moitié noire. Bande claire (formulaire et résultats) puis bande noire pleine largeur (carte, graphique, puce…), un espace clair avant le pied de page. Space · Mission : trois réglages côte à côte puis fiche de mission en bande noire.

## v0.21 (2026-12-11) : filets (calm.css)
- Filets du haut des accès (« 001 Simuler un crédit… ») et de la flotte Space : même finesse et même teinte que les filets verticaux (plus de trait noir épais), et ils vont jusqu'aux bords de la page.
- Liste + fiche des hubs : plus de rectangle autour ; le bloc touche les bords gauche et droit de la page (ligne active noire collée à gauche), avec un filet fin en haut et en bas. Mobile inchangé.

## v0.22 (2026-12-11) : pages d'outils en un seul bloc noir (calm.css)
- Formulaire, résultats et visualisation (carte, graphique, puce…) sont sur la même ligne et dans la même couleur : un bloc noir (#0B0B0B) sous l'en-tête clair, collé au pied de page noir (plus de bande claire entre les deux). Les anciens bandeaux « clair puis noir » de v0.20 sont retirés. Attribut `data-dark` ajouté sur `.mp-form`, `.mp-list`, `.sm-form`, `.so-stats` (sources fil.py, mobility/*.html, space/*.html) pour que l'en-tête s'adapte.
- Formulaire : champs, échange, voyageurs et classe à la même hauteur (52 px) et alignés par le bas, 20 px d'écart ; « Trier » sans bande.
- Space · Mission : réglages à gauche, fiche à droite, tout en noir. Space · Constellation : bande de chiffres (En orbite…) en noir.

## v0.23 (2026-12-11) : menus déroulants, sous-barre Sports, étiquettes de carte
- Tous les menus déroulants du site (`<select>`) prennent l'esthétique de « Région » de l'espace Sports : champ clair bordé, liste en lignes à filets fins, repère orange sur la ligne choisie, compteur en petites capitales à droite si l'option porte `data-n="…"`. Version noire (`.dd.dk`) dans les blocs noirs. Code : fin de `site.js` (le `<select>` natif reste, masqué, pour la valeur et les événements) et fin de `site.css`. L'ancien menu des régions (`es-dd`) est inchangé.
- Sous-barre Sports : « Football » retiré (Sports / [sport] / Espace personnel). Le football reste accessible depuis sa carte dans Sports.
- Positionnement : contrôle de débordement des 67 pages à 1440 et 390 px (aucun débordement), menu du formulaire non rogné sur mobile, étiquettes des villes de la carte Trajet sans chevauchement (mobility.js).

## v0.24 (2026-12-11) : écran de chargement
- À la première page ouverte dans un onglet (accueil ou n'importe quelle filiale) : fond blanc, grille de carrés du site, astérisque orange qui respire au centre, compteur 000 → 100 avec un filet orange, « Anthropic · 2051 » et « Claude Oracle 6.2 » en bas. Les cases se teintent du centre vers les bords à mesure que la page charge (images réelles + polices), puis l'astérisque se rétracte en un point et disparaît, et les carrés se retirent un par un en partant du centre, comme à une navigation.
- Durée : 1,3 s minimum, 4,2 s maximum même si une image traîne. Ne se rejoue pas en naviguant dans le site, ni au rechargement, ni au retour arrière (clé `tz-ld` dans sessionStorage). Pour le revoir : ouvrir le site dans un nouvel onglet. Coupé si « réduire les animations » est activé.
- Aucun flash : l'astérisque est déjà affiché en CSS avant que la page ne charge (classe `html.ld` posée par le petit script du `<head>`, dans `head()` de build.py), sécurité à 7 s si le JavaScript ne tourne pas.
- Code : fin de `assets/css/site.css` (bloc v0.24) et `assets/js/site.js` (dans la transition de page, avant `ready`). Les 68 pages générées ont le nouveau script du `<head>`. Stanza n'est pas concerné.

## v0.25 (2026-12-11)
- Frise Histoire : l orange et la mise en avant passent de 2047 a 2051 ; ajout d une ligne de prevision 2061 (etiquette Prevision, texte attenue). Sauvegarde v0.24 dans anthropic_site_sauvegardes/v0.24.

## v0.26 (2026-12-11)
- Repris de l autre version (Downloads/anthropic_sit) : Profil (en-tete texte seul + menu au survol, page profil.html a 4 sections, SANS icone ni photo de profil), abonnements Anthropic Pass Essentiel/Integral/Famille et leurs effets (compte.js : filiales floutees hors formule, quota Oracle, profils du foyer), traductions en/es/zh/ja/ru (langues.js + assets/js/lang/*.js, chat Oracle et recherche des sports compris : chat.js, sports.js).
- Adapte a la charte : page Profil a bord, filets fins, formules en bloc noir, boutons carres, langue en menu « Region », carte hors formule noire. Traductions ajoutees pour la frise 2047/2051/2061.
- Icone du bot : ombre portee retiree (chat.css).
- Source : _generateur/profil/profil.html, assets/css/profil.css, assets/js/profil.js. Sauvegarde v0.25 dans anthropic_site_sauvegardes/v0.25.

## v0.27 (2026-12-11)
- Profil : Mes espaces personnels, images pleine case (comme les cartes de la page Sports) avec grille de carrés et reaction au survol. Abonnement : retour du flou de l ancienne version (formule actuelle nette, les autres en verre sur image floutee), sections sur toute la largeur.
- Animation de lancement : remplace le loader v0.24 par celle de Downloads/animation-entree (logo anime sur canvas + grille qui se trace + dissolution en carres). Accueil seulement, une fois par session ; `index.html?intro` pour la rejouer. Fichiers : assets/js/intro.js, assets/img/logo-anim-sheet.webp, bloc intro.css en fin de site.css ; head(intro=True) et footer(intro=True) dans build.py. Ancien loader (html.ld, .ldr, tz-ld) supprime.

## v0.28 (2026-12-11)
- Profil, Mes espaces personnels : meme traitement que les cartes Sports (photo pleine case, grille de 8 cases en carres flous sans traits, pastilles numero + filiale calees sur la grille, carres flous qui suivent le curseur au survol : code repris de sports.js dans profil.js). Cases recalculees quand l onglet s affiche (ResizeObserver).
- Abonnement : le flou se voit : photo presque nette sous les formules, formules non actives en verre depoli (flou 30 px, texte clair), formule actuelle nette et claire ; bandeau et chiffres pleine largeur.

## v0.29 (2026-12-11)
- Profil, Mes espaces personnels : pastilles numero et categorie retirees ; logo de la filiale (meme logo que l accueil, injecte par build.py dans window.PF_LOGOS) au centre du visuel, blanc, orange sur une filiale hors formule (mention Hors formule dans la ligne de texte).

## v0.30 (2026-12-11)
- Profil : carte Build = « 1 projet » au lieu de Stanza ; logos des visuels plus petits (36 %, max 140 px) ; grille de carres floutes presente meme quand on arrive par un clic d onglet (les onglets masques gardent leur largeur : .es-pan:not(.on) en visibility:hidden au lieu de display:none) ; en-tete Mon profil : photo a peine floutee + bloc d identite en verre depoli, comme la fenetre d abonnement.

## v0.31 (2026-12-11)
- Profil : filet « Utilisation » fin et pleine largeur ; filets noirs des statistiques et en-tetes de tableaux (sports.css) passes en var(--line) ; audit des bordures sombres sur les 69 pages.
- Espaces personnels : images cuites avec la grille de 8 colonnes et des cases floutees/teintees, comme les photos de sports (_generateur/bake_pf.py -> assets/img/pf/<filiale>.jpg, 1600x1000).
- Performance / latence : Lenis duration 0.65 -> 0.38 ; curseur sans evenement mousemove en double ; survol des carres flous plus reactif ; teinte de l en-tete limitee a 1 calcul / 90 ms ; videos d ambiance (Stanza, Histoire, foot) lues seulement a l ecran (data-ap + IntersectionObserver, preload none).
