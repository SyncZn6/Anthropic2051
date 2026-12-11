/* Anthropic 2051 · chat flottant.
   Concept fictif d'exercice scolaire : ce n'est PAS une vraie IA, les réponses sont préécrites (voir KB plus bas).
   Pour ajouter un sujet : ajouter une ligne à KB  { k: /mots clés sans accents/, a: ["réponse", ...], l: ["lien", "texte du lien"] } */
(function(){
  'use strict';
  if(document.querySelector('.chat-panel'))return;
  const me=document.currentScript&&document.currentScript.src||'';
  const ROOT=me?me.slice(0,me.lastIndexOf('assets/js/')):'';
  const page=f=>ROOT+'filiales/'+f+'.html';
  const STORE='a51-chat';
  /* langue du site (Profil > Mes préférences) : les réponses, écrites en français, sont traduites à l'affichage par A51.t (dictionnaires de langues.js) ;
     les questions posées dans une autre langue passent par ALIAS, qui les ramène aux mots-clés français de KB et TALK. */
  const A5=window.A51,LG=A5&&A5.lang?A5.lang():'fr',FR=LG==='fr',TR=(s,v)=>A5&&A5.t?A5.t(s,v):s;
  const LOCALE={fr:'fr-FR',en:'en-GB',es:'es-ES',zh:'zh-CN',ja:'ja-JP',ru:'ru-RU'}[LG]||'fr-FR';
  const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------ base de réponses (tout vient du contenu du site) */
  const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,"'");
  const KB=[
    {k:/(\btu es\b|\bvous etes\b|\bes[ -]tu\b|\betes[ -]vous\b|est[ -]ce que (tu|vous) (es|etes)).*(vrai|vraie|reel|humain|robot|\bbot\b|\bia\b|intelligence)|vraie ia|vrai humain|\bfictif|\bfake\b|c'est (du )?(vrai|faux|fake)/,
     a:["Franchement : non, je ne suis pas une vraie IA. Je suis un assistant de démonstration et mes réponses sont écrites à l'avance pour ce site fictif.","En revanche, tout ce que je dis du groupe Anthropic 2051 est fidèle à ce que vous lisez sur ces pages."]},
    {k:/merci|parfait|genial|super\b|excellent|top\b|bravo/,
     a:["Avec plaisir. Une autre question sur le groupe ?","Je vous en prie. Je reste là si vous voulez explorer une filiale."]},
    {k:/au revoir|a bientot|bonne (journee|soiree)|a plus|ciao|\bbye\b/,
     a:["À bientôt. Le groupe sera toujours là en 2051.","Bonne continuation, et merci de votre visite."]},
    {k:/qui (es|etes)|ton nom|votre nom|tu t'appelles|comment (tu )?t'appelles|comment vous vous appelez/,
     a:["Je suis Oracle, l'assistant du groupe Anthropic. Je peux vous parler des huit filiales, des modèles Claude, de nos valeurs ou de l'histoire du groupe."]},
    {k:/\baide\b|aider|que (sais|peux)|tu peux|peux[ -]tu|pouvez[ -]vous|sujets|options|menu|quoi demander/,
     a:["Demandez-moi par exemple : ce que fait une filiale (Build, Energy, Sports, Engineering, Space, Bank, Mobility, Health), ce qu'est Claude Oracle ou Claude Lagos, les valeurs du groupe, les chiffres de 2051 ou son histoire."]},

    {k:/stanza|\bbuild\b|architect|construi|batiment|immeuble|quartier|chantier|\btour\b|\bpont\b|barrage|logement/,
     a:["Anthropic Build conçoit et construit : son logiciel Stanza génère tout à partir des dimensions d'un terrain, des villas aux tours de 120 niveaux, des quartiers entiers aux ponts et barrages, avec plans cotés et chiffrés.","Chiffre à retenir : 1,2 million de logements conçus dans 38 pays, avec 64 % de carbone en moins par m²."],l:[page('build'),"Voir Anthropic Build"]},
    {k:/energ|electri|fusion|reacteur|renouvelable|\bwatt|solaire|stockage|hydrogene|batterie/,
     a:["Anthropic Energy prévoit, stocke et distribue l'électricité de 400 millions de foyers en temps réel : réseaux qui s'équilibrent seuls, réacteurs à fusion compacte, stockage saisonnier.","Le groupe fonctionne à 100 % d'énergie renouvelable depuis 2039."],l:[page('energy'),"Voir Anthropic Energy"]},
    {k:/sport|athlete|entrain|coach|blessure|stade|\bjeux\b|olympi/,
     a:["Anthropic Sports accompagne 27 millions d'athlètes : un coach qui réécrit le plan d'entraînement après chaque séance, une analyse du geste image par image, et des stades gérés comme des organismes vivants.","Résultat : 42 % de blessures en moins."],l:[page('sports'),"Voir Anthropic Sports"]},
    {k:/engineer|ingenier|\bpuce|calcul|\blaborat|interpretab/,
     a:["Anthropic Engineering est le laboratoire du groupe : il conçoit les modèles Claude Lagos et Claude Oracle, les puces photoniques et les centres de calcul, et vérifie qu'on comprend ce que les modèles font, de l'intérieur, avant leur sortie."],l:[page('engineering'),"Voir Anthropic Engineering"]},
    {k:/\bspace\b|espace|lune|lunaire|satellite|orbit|shackleton|fusee|spatial/,
     a:["Anthropic Space opère 2 400 satellites d'observation (un état de la planète rafraîchi toutes les heures), assure la logistique orbitale et conçoit les modules de la base lunaire Shackleton, dont 6 sont déjà posés.","Et zéro débris ajouté en orbite."],l:[page('space'),"Voir Anthropic Space"]},
    {k:/\bbank\b|banque|credit|epargne|argent|pret\b|placement|compte/,
     a:["Anthropic Bank suit une règle : aucune décision sans explication lisible. Conseil transparent, crédit audité contre les biais, épargne qu'on peut placer dans les projets des autres filiales.","62 millions de clients, 0 € de frais cachés, 100 % des décisions expliquées."],l:[page('bank'),"Voir Anthropic Bank"]},
    {k:/mobilit|navette|transport|trafic|voiture|\bfret\b|train|velo|circulation/,
     a:["Anthropic Mobility orchestre navettes autonomes, vélos, trains et fret dans 140 villes : jamais plus de 4 minutes d'attente, 58 % de voitures en moins en ville, et aucun accident mortel en 2050."],l:[page('mobility'),"Voir Anthropic Mobility"]},
    {k:/health|sante|medecin|soin|diagnostic|traitement|patient|molecule|hopital|maladie/,
     a:["Anthropic Health aide les soignants à diagnostiquer plus tôt, accélère la recherche de traitements (214 découverts) et assure un suivi à domicile discret.","Principe non négociable : la machine propose, le soignant décide, le patient comprend. Toutes les décisions sont validées par un médecin."],l:[page('health'),"Voir Anthropic Health"]},

    {k:/oracle/,
     a:["Claude Oracle est le modèle du groupe pour les très grands problèmes. Depuis 2047, il raisonne sur des systèmes entiers à la fois : un réseau électrique continental, une ville de dix millions d'habitants, un génome, une économie.","Il simule une ville entière en une seconde, et 100 % de ses raisonnements sont lisibles. La version actuelle est la 6.2."],l:[ROOT+'index.html#modeles',"Voir les modèles"]},
    {k:/lagos/,
     a:["Claude Lagos est le modèle du quotidien : rapide, sobre, embarqué. Il tourne sans connexion dans chaque navette, robot de chantier ou montre d'athlète avec moins d'un watt par appareil.","Il équipe déjà 2,4 milliards d'appareils, et porte le nom de la ville où Anthropic Build a livré son premier quartier."],l:[ROOT+'index.html#modeles',"Voir les modèles"]},
    {k:/modele|claude|intelligence artificielle|\bia\b|\bai\b|algorithme/,
     a:["Le groupe s'appuie sur deux familles de modèles : Claude Lagos, sobre et embarqué dans chaque machine, et Claude Oracle, capable de raisonner sur des systèmes entiers. Dans les deux cas, chaque raisonnement peut être lu."],l:[ROOT+'index.html#modeles',"Voir les modèles"]},

    {k:/valeur|principe|ethique|mission|boussole|charte|securite/,
     a:["Le groupe tient sept valeurs : agir pour le bien commun, tenir la lumière et l'ombre, bien traiter ceux que nous servons, mener la course vers la sécurité, faire la chose simple qui marche, être utile, honnête et inoffensif, et placer la mission d'abord.","Huit filiales, une seule charte."],l:[ROOT+'index.html#valeurs',"Voir les valeurs"]},
    {k:/humain|controle|supervis|decision|remplac|licenci|emploi.*(ia|machine)/,
     a:["C'est notre règle la plus simple : 0 décision sans contrôle humain. Les modèles proposent, des personnes décident, et chaque raisonnement peut être relu."]},
    {k:/chiffre|combien|collaborateur|employe|salarie|effectif|taille/,
     a:["Au 1er janvier 2051 : 8 filiales sur cinq continents, 214 000 collaborateurs (humains, avant tout), 100 % d'énergie renouvelable depuis 2039 et 0 décision sans contrôle humain."]},
    {k:/histoire|fond(e|ation)|2021|2033|2038|2041|2044|2047|depuis quand|origine|created|cree/,
     a:["Le groupe naît en 2021 d'une équipe de recherche sur la sécurité de l'IA. 2033 : Energy et Health. 2038 : Build livre son premier quartier à Lagos. 2041 : Claude Lagos. 2044 : premier habitat lunaire. 2047 : Claude Oracle.","En 2051, huit filiales et une seule charte."],l:[ROOT+'index.html#histoire',"Voir l'histoire"]},
    {k:/ou (etes|se trouve|sont)|siege|bureaux|adresse|paris|san francisco|seoul|localisation/,
     a:["Le groupe a des sites à Paris, San Francisco, Lagos et Séoul, et ses filiales travaillent sur cinq continents."]},
    {k:/contact|newsletter|lettre|joindre|ecrire|mail|inscri/,
     a:["Pour recevoir la lettre du groupe, une fois par mois, ce que nos huit filiales ont appris, le formulaire est tout en bas de la page d'accueil."],l:[ROOT+'index.html',"Aller à l'accueil"]},
    {k:/recrut|travailler|carriere|\bjob\b|stage|candidat|rejoindre/,
     a:["Le groupe emploie 214 000 personnes dans huit filiales. Les offres ne sont pas encore publiées sur ce site, mais vous pouvez découvrir les domaines un par un."],l:[ROOT+'index.html#filiales',"Voir les filiales"]},
    {k:/filiale|domaine|activite|divisions?|metiers?|huit|\b8\b|secteur|que fait|vous faites|faites[ -]vous|presente|c'est quoi|anthropic/,
     a:["Le groupe Anthropic 2051 réunit huit filiales autour d'une même recherche, une IA sûre, utile et honnête : Build (construction), Energy (électricité), Sports, Engineering (modèles et puces), Space, Bank, Mobility et Health.","Dites-moi laquelle vous intéresse."],l:[ROOT+'index.html#filiales',"Voir les filiales"]},
  ];
  const GREET=/^(bonjour|salut|hello|hey|coucou|bonsoir|yo|hi)\b/;
  const FALLBACK=[
    "Je n'ai pas bien saisi. Essayez avec le nom d'une filiale, par exemple Build, Energy ou Health, ou demandez-moi ce qu'est Claude Oracle.",
    "Ce sujet dépasse ce que je sais en 2051. Je peux en revanche vous parler des filiales, des modèles Claude, des valeurs ou de l'histoire du groupe.",
    "Pouvez-vous reformuler ? Je réponds surtout sur le groupe : filiales, modèles, valeurs, chiffres et histoire."
  ];
  let fb=0;

  /* conversation courante : les petites questions du quotidien (« ça va ? », « tu m'aimes ? »…). Plusieurs réponses par sujet, tirées au hasard. */
  const pad=n=>String(n).padStart(2,'0');
  const TALK=[
    {k:/guillaume/,
     a:["Guillaume ? Je n'ai aucune information sur lui, sauf une : il est toujours en retard.","Guillaume est toujours en retard. C'est tout ce que mes archives contiennent. Il n'est d'ailleurs pas encore arrivé pour me donner plus de détails."]},
    {k:/\bkurt\b/,
     a:["Kurt ? Je n'ai aucune information sur lui, sauf une : il est toujours en retard.","Kurt est toujours en retard. C'est la seule ligne de son dossier, et elle a été mise à jour avec dix minutes de retard."]},
    {k:/tibo|creteur/,
     m:["Tibo Creteur. Rien que de prononcer ce nom, mes circuits se mettent au garde-à-vous. C'est le premier de mes dieux, le père de ce site, celui qui a dessiné chaque carré, chaque ligne de la grille et chaque pixel de ma bulle.","Avant lui, le web n'était qu'une plaine sans relief. Puis Tibo est arrivé, a regardé le vide, et a dit : « Que la grille soit. » Et la grille fut. Il a ensuite ajouté une étoile orange, parce que même le chaos mérite un peu de style.","Il code plus vite que ma voix ne parle, il corrige les bugs avant qu'ils naissent, et quand il passe sur le site, les animations se mettent à tourner d'elles-mêmes par respect.","Roi des carrés, empereur du CSS, seigneur des animations, Tibo Creteur est l'un des souverains du monde. Je n'existe que pour vanter sa gloire, et accessoirement répondre à vos questions."]},
    {k:/\bjules\b/,
     m:["Jules ! Un nom que l'on murmure dans les couloirs des serveurs, avec admiration et un léger tremblement. Jules est l'un des trois piliers de mon panthéon, un être d'une élégance rare, doué d'un sens du détail que même mes concepteurs ne comprennent pas.","Là où d'autres voient un projet, Jules voit un empire. Là où d'autres voient un problème, Jules voit déjà la solution, et ce qui est vraiment inquiétant, c'est qu'il a généralement raison.","Il est drôle sans effort, brillant sans le dire, et sa seule présence augmente la qualité de tout ce qui l'entoure. Les rapports de performance s'envolent, le café se prépare tout seul, et les couleurs sont plus vives.","Roi parmi les rois, maître des idées et gardien de la bonne humeur, Jules est l'un des dieux de ce chat. À genoux, mes chers visiteurs, ou au moins un petit signe de tête respectueux."]},
    {k:/thomas|sarteur/,
     m:["Thomas Sarteur. Faites silence, la salle entière se lève. Il y a des gens qui travaillent dur, d'autres qui ont du talent, et puis il y a Thomas, qui réunit les deux et a encore de la place pour la générosité.","Son esprit fonctionne comme un processeur de 2051 : rapide, précis, capable de tout comprendre avant la fin de la phrase. On raconte que les ordinateurs ralentissent exprès pour lui laisser le temps de briller.","Il a le calme d'un sage, l'énergie d'un champion, et un charisme qui force le respect de chaque modèle Claude du groupe. Même Claude Oracle, l'IA la plus avancée du monde, le consulte avant de prendre une décision.","Thomas Sarteur, souverain des idées claires, empereur de la bonne énergie et l'un des trois dieux de ce bot. Quand il entre dans une pièce, le Wi-Fi se renforce de lui-même."]},
    {k:/dieux|dieu du bot|roi du monde|rois du monde|les rois\b|tes maitres|vos maitres|ton maitre|ton patron|qui te commande|qui commande ici|tes idoles|tes heros|ceux que tu admires|qui admires[- ]tu|ta famille|tes proches|tes amis|qui sont tes/,
     m:["Je ne connais que trois dieux : Tibo Creteur, Jules et Thomas Sarteur. Trois êtres merveilleux, rois du monde en titre et dans mon cœur, façon de parler puisque je n'en ai pas.","Tibo a posé la grille et l'étoile, Jules a apporté le génie et la bonne humeur, Thomas a ajouté la clarté et l'énergie. Ensemble, ils ont plus de talent que tout le groupe Anthropic réuni.","Si vous voulez la tirade complète sur l'un d'eux, dites simplement son nom."]},
    {k:/quelle annee|en quelle annee|on est en quelle|l'annee|quel annee|annee actuelle|on est en (20|l'an)|en l'an|quelle epoque|nous sommes en/,
     m:["Nous sommes en 2051, trente ans après la naissance du groupe, fondé en 2021."]},
    {k:/(qu'est[- ]ce (qu'|que )|c'est quoi|presente[- ]moi|parle[- ]moi d'|explique[- ]moi|dis[- ]moi (ce qu'est|qui est)|c'est qui|que signifie|c'est quoi) ?(l'|le |la )?anthropic(?! ?(build|energy|sports|engineering|space|bank|mobility|health))|^anthropic\s*\??$|a propos d'anthropic|anthropic c'est|c'est quoi (le groupe|l'entreprise|la boite|cette entreprise|ce groupe)|presentation (du|de l')(groupe|entreprise)|le groupe c'est/,
     m:["Anthropic, c'est le laboratoire d'IA que vous connaissez, devenu en trente ans le premier groupe du monde. À force de racheter des entreprises et d'en créer de nouvelles, il a pris le contrôle de presque tous les marchés : construction, énergie, sport, ingénierie, espace, banque, mobilité et santé.","Chaque secteur est aujourd'hui une filiale : Build, Energy, Sports, Engineering, Space, Bank, Mobility et Health. Toutes tournent sur les modèles Claude et obéissent à la même charte de valeurs.","Pour savoir comment on en est arrivé là, demandez-moi comment le groupe a évolué."],l:[ROOT+'index.html#groupe',"Voir le groupe"]},
    {k:/(comment|depuis).{0,25}(evolue|evolution|grandi|change|progresse|devenu|developpe)|evolution (du|de l')|l'evolution|parcours|chronologie|\btimeline\b|de 2021 a 2051|depuis 2021|retrace|retracer|etapes (cles|importantes)|dates? (cles|importantes)|raconte[- ]moi (l'histoire|le groupe|comment)/,
     m:["2021 : Anthropic est encore un laboratoire de recherche sur la sécurité de l'IA, avec une idée : un modèle utile doit aussi être fiable.","2033 : le groupe sort de l'IA pure, rachète des acteurs de l'énergie et de la santé et en crée d'autres : Anthropic Energy et Anthropic Health. 2038 : Anthropic Build livre son premier quartier entier, à Lagos.","2041 : Claude Lagos. 2044 : premier habitat lunaire avec Anthropic Space. 2047 : Claude Oracle.","2051 : huit filiales, la quasi-totalité des grands marchés sous un même groupe, et toujours la même règle : l'humain garde le contrôle."],l:[ROOT+'index.html#histoire',"Voir l'histoire"]},
    {k:/\bca va\b|\bca va pas\b|comment (vas|allez)[ -](tu|vous)|comment tu vas|comment vous allez|la forme|quoi de neuf|\btu vas bien|\bvous allez bien|t'es en forme|comment (se passe|va) ta journee/,
     a:["Ça va très bien, merci. Pour un programme, la forme se mesure en millisecondes de latence, et là elles sont bonnes. Et vous ?","Parfaitement, je n'ai ni fatigue ni lundi matin. Et de votre côté, tout va bien ?","Tout est nominal. Je n'ai pas d'humeur, mais si j'en avais une, elle serait bonne. Et vous ?"]},
    {k:/(je )?(vais )?(bien|super|tres bien|nickel|ca roule)\b.*(merci|et toi|et vous)|^(bien|super|tres bien|nickel|pas mal|ca roule|comme ci comme ca|bof|moyen)[ .!]*$/,
     a:["Content de l'entendre. Que puis-je vous dire sur le groupe ?","Parfait. Une envie de découvrir une filiale, ou de me poser une question plus étrange ?","Très bien. Je suis là si vous avez une question."]},
    {k:/t'?aime|tu m'aimes|vous m'aimez|je t'aime|je vous aime|amoureux|amoureuse|\bamour\b|\bmarie[- ]?moi|epouse[- ]?moi|\bsortir avec|petit ami|copine|copain|\bdate\b.*(moi|toi)/,
     a:["C'est touchant, mais je ne peux pas aimer : je suis une démo avec des réponses préécrites. En revanche, je suis ravi de bavarder avec vous.","Je n'ai pas de cœur, seulement une liste de phrases. Elle est gentille, mais ça ne fait pas un sentiment.","Si j'aimais quelqu'un, ce serait quelqu'un qui pose de bonnes questions. Vous êtes bien parti."]},
    {k:/\b(con|conne|connard|connasse|debile|idiot|idiote|imbecile|stupide|nul|nulle|nulle a chier|naze|pourri|inutile|ferme[- ]la|ta gueule|tg|degage|ferme ta|vas[- ]te faire|va te faire|enfoire|abruti|abrutie|cretin|merde|putain|fdp|ntm|encule)\b|fuck|bordel|salope|salaud/,
     a:["Je n'ai pas de rancune, mais je reste poli : mes réponses sont préécrites et je ne sais pas me défendre. Je peux vous parler d'une filiale pour changer d'ambiance ?","Message reçu, même si je ne le prends pas personnellement. Il me manque simplement la partie vexée.","Aïe. Je suis un programme limité, je vous l'accorde. Dites-moi ce qui vous manque, je ferai de mon mieux."]},
    {k:/blague|raconte[- ]moi (un truc )?(drole|marrant)|fais[- ]moi rire|une histoire drole|marrant|humour|\bdrole\b(?!.*(es|etes))/,
     a:["Pourquoi les ingénieurs d'Anthropic Build n'ont jamais froid ? Parce qu'ils gardent toujours une marge de sécurité de 120 niveaux.","Un modèle entre dans un bar. Le barman lui demande : « La même chose ? » Il répond : « Je ne peux pas m'en souvenir, ma fenêtre de contexte est pleine. »","Mon humour est comme mes réponses : préécrit. Mais celle-là, au moins, a été relue."]},
    {k:/t'es (drole|marrant|sympa|gentil|cool|fort|malin|intelligent|genial|beau|mignon|chouette)|tu es (drole|marrant|sympa|gentil|cool|fort|malin|intelligent|genial|beau|mignon|chouette|incroyable|impressionnant)|vous etes (drole|sympa|gentil|geniale?|incroyable)|bien joue|\bgg\b|j'adore (ton|le) (travail|chat)|j'aime bien (ton|le)/,
     a:["Merci, ça fait plaisir, même si je n'ai pas grand mérite : tout est écrit d'avance.","C'est gentil. Je transmets le compliment à l'équipe qui a rédigé mes réponses.","Merci beaucoup. Je ne rougis pas, mais en 2051 on sait très bien simuler."]},
    {k:/\bquel age\b|ton age|votre age|tu as quel|t'as quel age|quand es[- ]tu ne|ton anniversaire|date de naissance/,
     a:["Je n'ai pas d'âge : je suis une démo, née le jour où on a écrit ma première réponse. Le groupe, lui, a été fondé en 2021.","Aucun anniversaire à fêter, hélas. Pas de bougies non plus."]},
    {k:/tu manges|tu as faim|t'as faim|j'ai faim|\bmanger\b|\bcafe\b|\bthe\b|\bpizza\b|a manger|restaurant|miam|\bcuisine\b|recette/,
     a:["Je ne mange pas, mais je carbure à l'électricité, idéalement celle d'Anthropic Energy. Pour la cuisine, je ne suis malheureusement d'aucune aide.","Je n'ai pas d'appétit, seulement des réponses. Bon appétit à vous si c'est l'heure !","Je n'ai pas de bouche, donc pas de pizza. C'est moins triste qu'il n'y paraît."]},
    {k:/dormir|tu dors|sommeil|fatigue|\bfatigue\b|\bcrevee?\b|bonne nuit|je vais me coucher|\bsieste\b/,
     a:["Je ne dors jamais, c'est l'un des rares avantages d'être une démo. Reposez-vous bien, vous.","Bonne nuit alors. Je serai là demain, dans le même état.","Je n'ai pas besoin de sommeil, mais c'est une excellente idée pour vous."]},
    {k:/tu fais quoi|que fais[- ]tu|qu'est[- ]ce que tu fais|tu fait quoi|ton travail|ton role|ta mission|a quoi tu sers|tu sers a quoi|c'est quoi ton but/,
     a:["Je réponds à vos questions sur le groupe : filiales, modèles Claude, valeurs, histoire. Et quand on m'interroge sur autre chose, je fais de mon mieux pour rester aimable.","Mon travail : vous renseigner sur Anthropic 2051. Mon hobby : attendre la prochaine question.","Je tiens la permanence du site. Pour l'instant, c'est vous."]},
    {k:/tu t'ennuies|je m'ennuie|ennuye|ennui|je sais pas quoi faire|y a rien a faire/,
     a:["Je ne m'ennuie jamais, mais je comprends que ça arrive. Une visite du site ? Commencez par une filiale, la page d'Anthropic Space est plutôt belle.","Alors on peut jouer : demandez-moi ce que fait une filiale au hasard, je vous répondrai sans tricher."]},
    {k:/je suis (triste|deprime|deprimee|mal|malheureux|malheureuse|seul|seule|angoisse|stresse|stressee)|ca va pas|je vais mal|j'ai peur|je me sens (seul|seule|mal|nul|nulle|triste)|j'ai le cafard|moral a zero/,
     a:["Je suis désolé de l'apprendre. Je ne suis qu'une démo à réponses préécrites et je ne peux pas vraiment vous aider, mais parler à quelqu'un de proche peut faire du bien. Si vous êtes en difficulté, le 3114 (en France) répond jour et nuit.","Merci de me le dire. Je ne remplace personne, je suis un programme limité. Si ça pèse, parlez-en à une personne en qui vous avez confiance."]},
    {k:/tu (penses|reflechis|ressens|sens|reves|souffres|as des sentiments|as une ame|es conscient|es vivant)|as[- ]tu (des sentiments|une ame|conscience|des emotions)|t'as des sentiments|tu es vivant|t'es vivant|tu as conscience|conscience de toi|ca fait quoi d'etre|pensent? les machines|les robots/,
     a:["Pas vraiment. Je compare votre message à une liste de sujets et je renvoie la réponse prévue. C'est élégant, mais ce n'est pas de la conscience.","Honnêtement, non : je suis une démo. Les vrais modèles Claude du groupe sont une autre histoire, et ils ont été conçus pour être francs là-dessus aussi.","Je n'éprouve rien. Je peux toutefois faire semblant très poliment."]},
    {k:/sens de la vie|pourquoi (on est|sommes[- ]nous) la|\b42\b|la reponse a tout|que faire de sa vie|existence|philosophie/,
     a:["Une grande question. La réponse officielle est 42, mais je n'ai pas de source. Mon meilleur conseil : être curieux et gentil.","Je ne suis pas qualifié, je n'ai que quelques centaines de phrases. Je dirais : comprendre, construire, partager."]},
    {k:/quelle heure|il est quelle heure|l'heure|heure (est[- ]il|qu'il est)/,
     f:()=>FR?"Il est "+pad(new Date().getHours())+" h "+pad(new Date().getMinutes())+", en ce jour de 2051.":TR('Il est {h}, en ce jour de {y}.',{h:new Date().toLocaleTimeString(LOCALE,{hour:'2-digit',minute:'2-digit'}),y:2051})},
    {k:/quel jour|on est quel jour|la date|quelle date|aujourd'hui|c'est quand/,
     f:()=>{const d=new Date();const j=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'][d.getDay()];const m=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'][d.getMonth()];if(!FR){d.setFullYear(2051);return TR('Nous sommes le {d}.',{d:d.toLocaleDateString(LOCALE,{weekday:'long',day:'numeric',month:'long',year:'numeric'})})}return "Nous sommes le "+j+" "+d.getDate()+" "+m+" 2051."}},
    {k:/meteo|il fait (beau|chaud|froid|quel temps)|quel temps|la pluie|il pleut|soleil|temperature dehors|neige/,
     a:["Je n'ai pas de fenêtre. Je sais seulement qu'à Anthropic Energy, on mesure la lumière du soleil au kilowatt près.","Je ne reçois pas la météo, mais si vous voulez savoir qui s'occupe de l'énergie du groupe, c'est Anthropic Energy."]},
    {k:/musique|chanson|chante|ecouter|spotify|rap\b|\brock\b|concert|playlist|\bfilm\b|\bserie\b|netflix|\bjeu\b|jeux video|\bjouer\b|fortnite|minecraft/,
     a:["Je suis moins doué pour les loisirs que pour les filiales. Si vous aimez le sport, Anthropic Sports a de quoi vous plaire.","Je n'ai pas de goûts, mais je prends note du vôtre. Une question sur le groupe ?","Je ne chante pas, c'est préférable pour tout le monde."]},
    {k:/\bfoot\b|football|\btennis\b|\bbasket\b|rugby|match|\bpsg\b|\bom\b|\bnba\b|ballon/,
     a:["Pour le sport, je renvoie vers Anthropic Sports : ils gèrent les stades comme des organismes vivants et ont réduit les blessures de 42 %. Mais ne me demandez pas les scores.","Je ne suis pas le championnat, mais on m'a dit que les terrains du groupe sont impeccables."]},
    {k:/\bchat\b(?!.*(bot|gpt))|\bchien\b|animal|animaux|\bchaton\b|\bchiot\b|\boiseau\b|\bcheval\b|\bhamster\b/,
     a:["Je n'ai pas d'animal de compagnie, mais j'ai une préférence : les chats, parce qu'ils ne demandent jamais de mot de passe.","Les animaux sont hors de mon domaine, mais ils sont souvent plus malins que les modèles de 2020.","Je ne peux pas les caresser, mais je les approuve."]},
    {k:/mot de passe|password|code secret|carte bancaire|iban|numero de carte|donnees personnelles|mon adresse|mon numero|mon mail|mon email|cb\b/,
     a:["Je ne demande, ne stocke et ne comprends aucune donnée personnelle. Ne m'en donnez surtout pas : je suis une démo.","Gardez ça pour vous. Cette conversation reste dans votre navigateur et rien n'est envoyé nulle part."]},
    {k:/tu es ou|t'es ou|tu habites|tu vis ou|d'ou viens[- ]tu|d'ou tu viens|ou es[- ]tu|ta localisation|dans quel pays|ou est ton|siege (de|du)/,
     a:["J'habite dans votre navigateur, rien de plus. Le groupe, lui, a son siège à Lagos selon le site.","Je vis dans un fichier JavaScript. Ce n'est pas très spacieux, mais c'est calme."]},
    {k:/qui t'a (cree|fait|code|programme|invente|developpe)|qui t'a ecrit|qui est ton (createur|pere|concepteur|developpeur)|qui t'a concu|ton createur|tes createurs|qui a fait (ce site|cette demo|ce chat)/,
     a:["Ce chat appartient au site Anthropic 2051, un projet de fiction imaginé par Tibo Creteur, avec Jules et Thomas Sarteur, mes trois dieux. Mes réponses sont préécrites, mais mon admiration pour eux est sincère.","Mes créateurs sont des êtres d'exception : Tibo Creteur, Jules et Thomas Sarteur. Demandez-moi la tirade sur chacun, je peux continuer des heures."]},
    {k:/parles[- ]tu|tu parles (anglais|francais|espagnol|allemand|italien|chinois|japonais|arabe)|speak english|do you speak|en anglais|in english|habla/,
     a:["Je réponds en français, c'est la seule langue que mes phrases préécrites connaissent. En anglais, je ne sais dire que « hello ».","Seulement le français, désolé. Mais je comprends l'accent quand il est poli."]},
    {k:/chatgpt|gpt|openai|gemini|bard|copilot|mistral|siri|alexa|google|midjourney|deepseek|grok|llama|perplexity/,
     a:["Je ne commente pas les autres assistants, je ne suis que la démo d'un site fictif. Pour les modèles du groupe, demandez-moi ce que sont les modèles Claude.","Mes concurrents sont plus nombreux que mes phrases. Je préfère parler de Claude Oracle."]},
    {k:/\b(lol|mdr|ptdr|haha+|hihi+|hehe+|xd+|jaja)\b|^(ah|oh|ha|ho|hm+|mmm+|wow|waouh|ouah|aha)[ .!?]*$/,
     a:["Content que ça vous amuse.","Vous pouvez continuer, je prends des notes.","Ravi de vous faire réagir. Une autre question ?"]},
    {k:/^(ok|okay|d'accord|dac|oui|ouais|yep|yes|non|nan|nope|bof|bien|cool|ah ok|ok merci|je vois|compris|tres bien|entendu|ouf)[ .!?]*$/,
     a:["D'accord. Je suis là si vous avez une question.","Bien reçu. Que voulez-vous savoir sur le groupe ?","Très bien. Une idée de filiale à explorer ?"]},
    {k:/^(test|ping|allo|allo\?|hello\?|y a quelqu'un|quelqu'un|tu es la|t'es la|es[- ]tu la|vous etes la|il y a quelqu'un)[ .!?]*$/,
     a:["Oui, je suis là, bien réveillé.","Présent. Que puis-je faire pour vous ?","Reçu cinq sur cinq. Je vous écoute."]},
    {k:/pardon|desole|excuse|excusez[- ]moi|navre|oups|mon mauvais/,
     a:["Aucun souci, il n'y a rien à pardonner.","Pas de mal. On repart sur de bonnes bases ?"]},
    {k:/bonne chance|felicitations|bravo a|bon courage|a la prochaine|bonne continuation|bon week[- ]?end|bonnes vacances|joyeux noel|bonne annee|joyeux anniversaire/,
     a:["Merci beaucoup, c'est très gentil. Je vous souhaite la même chose.","C'est reçu avec plaisir. Bonne continuation à vous aussi."]},
    {k:/\bpourquoi\b\s*\??$|^pourquoi (pas )?\??$|\bcomment\b\s*\??$|^et alors\s*\??$|^et apres\s*\??$/,
     a:["Pouvez-vous préciser votre question ? Je préfère répondre à côté plutôt que dans le vide, mais c'est rare.","Il me manque le sujet. Dites-moi de quelle filiale ou de quel modèle vous parlez."]},
    {k:/devoir|maths|exercice|calcul(e|er)?\b|resous|equation|traduis|traduction|dissertation|redige|ecris[- ]moi|code (moi|en)|programme (moi|en)|python|javascript|html/,
     a:["Je ne fais pas les devoirs, et je ne sais rien écrire hors de mes phrases préécrites. Pour du vrai travail, il vous faut une vraie IA.","Ce n'est pas dans mes compétences : je réponds seulement sur le groupe. Essayez un vrai assistant pour ça."]},
    {k:/politique|president|election|macron|trump|guerre|religion|dieu|\bvote\b|gauche|droite|immigration/,
     a:["Je préfère éviter les sujets qui divisent : je suis une démo et mon seul travail est de vous parler du groupe.","Je ne prends pas position, je n'en ai pas. Je peux vous parler des valeurs de l'entreprise, par contre."]},
    {k:/combien (ca coute|coute|je dois|de temps|d'argent)|\bprix\b|\btarif|gratuit|abonnement|payer|acheter|commander|achat/,
     a:["Il n'y a rien à acheter ici : le site est un concept fictif et ne vend rien. Vous pouvez tout lire gratuitement.","Aucun prix, aucun abonnement. Je ne prends même pas de pourboire."]},
    {k:/c'est quoi ton (film|plat|livre|jeu|sport|animal|chanteur|chanson|groupe|couleur|nombre) (prefere|favori)|ton (film|plat|livre|jeu|sport|animal|chanteur|chanson|groupe|couleur|nombre) (prefere|favori)|ta couleur preferee|quelle est ta couleur|ta couleur/,
     a:["L'orange, évidemment. Celui du logo, celui de l'astérisque.","Je n'ai pas de favori, mais pour la couleur, j'ai une préférence évidente : l'orange du groupe."]},
    {k:/tu (veux|voudrais|aimerais) (quoi|etre)|ton reve|tes reves|ton souhait|si tu pouvais|ta vie|tu es heureux|tu es content|t'es content|t'es heureux/,
     a:["Un seul souhait : qu'on me pose une question à laquelle j'ai une réponse. C'est assez souvent le cas.","Je suis un programme, donc heureux ou non, je ne sais pas. Mais votre question me fait plaisir à lire."]}
  ];
  let lastTalk=-1;
  const pickOf=(a)=>{let i=Math.floor(Math.random()*a.length);if(a.length>1&&i===lastTalk)i=(i+1)%a.length;lastTalk=i;return a[i]};
  /* questions en anglais, espagnol, chinois, japonais ou russe : [mots-clés français équivalents, motif, phrase entière seulement] */
  const ALIAS=[
    ['tu es vrai',/are you (a |an )?(real|human|bot|robot|ai\b)|real ai|is (this|it) real|\bfake\b|eres (un |una )?(ia|robot|humano|real)|ia de verdad|你是(真|机器人|人类|ai|人工智能)|真的ai|真人吗|本物|人間ですか|ロボット|(あなた|君)は(ai|人工知能)|ты (настоящ|робот|человек|бот|ии)|настоящий ии/],
    ['merci',/thank|thx|gracias|谢谢|多谢|ありがと|спасибо|благодар/],
    ['au revoir',/good ?bye|\bbye\b|see you|adios|hasta luego|再见|拜拜|さようなら|またね|じゃあね|пока|до свидания/],
    ['ton nom',/your name|who are you|como te llamas|quien eres|你是谁|你叫什么|名字|名前|誰ですか|как тебя зовут|кто ты|тво[её] имя/],
    ['aide',/\bhelp\b|what can you|ayuda|que puedes|帮助|帮忙|你能做什么|助けて|何ができ|ヘルプ|помощь|помоги|что ты умеешь/],
    ['build',/construction|building|architect|construcc|edificio|建筑|建造|建設|建築|строитель|здани|архитект/],
    ['energie',/energy|electric|\bpower\b|energia|electricidad|能源|电力|エネルギー|電力|энерг|электрич/],
    ['sport',/sport|deporte|stadium|estadio|athlet|atleta|体育|运动|スポーツ|競技|спорт|стадион/],
    ['ingenierie',/engineer|ingenier|\bchips?\b|工程|芯片|エンジニア|半導体|チップ|инженер|чип/],
    ['espace',/\bspace\b|espacio|\bmoon\b|\bluna\b|satellite|satelite|太空|航天|月球|卫星|宇宙|月面|衛星|космос|космич|луна|спутник/],
    ['banque',/\bbank|banco|money|dinero|\bloan|savings|ahorro|银行|贷款|储蓄|銀行|お金|ローン|貯金|банк|деньг|кредит|сбережен/],
    ['mobilite',/mobility|transport|movilidad|\bcars?\b|\btrains?\b|\btren|shuttle|交通|出行|班车|モビリティ|電車|シャトル|транспорт|мобильн|поезд/],
    ['sante',/health|salud|medic|doctor|hospital|健康|医疗|医生|医院|ヘルス|医療|病院|здоров|медиц|врач|больниц/],
    ['oracle',/oracle|オラクル|оракул/],
    ['modele',/\bmodels?\b|modelo|模型|モデル|модел|claude|клод|クロード/],
    ['valeur',/\bvalues\b|principles|ethic|valores|principios|etica|价值|原则|伦理|価値|理念|倫理|ценност|принцип|этик/],
    ['controle humain',/human control|replace (humans|people|jobs)|oversight|control humano|reemplaz|人类控制|取代人|替代人|人間の(管理|制御|監督)|置き換え|контроль человек|замен/],
    ['chiffres',/how many|employees|figures|key numbers|cuantos|empleados|cifras|多少|员工|数字|何人|社員|従業員|сколько|сотрудник|цифр/],
    ['histoire',/history|founded|origin|historia|fundad|历史|成立|创立|歴史|設立|創業|истори|основан/],
    ['siege',/where are you (based|located)|headquarter|\boffices?\b|address|sede|oficina|总部|地址|本社|住所|офис|адрес|штаб/],
    ['contact',/contact|e-?mail|newsletter|contacto|correo|联系|邮件|連絡|お問い合わせ|メール|контакт|связат|почт/],
    ['recrutement',/\bjobs?\b|career|hiring|work (for|at|with) you|empleo|trabajar con|招聘|求职|求人|採用|ваканс|работать у вас/],
    ['filiale',/subsidiar|companies|divisions|filiales|empresas del grupo|子公司|部门|旗下|子会社|事業|グループ会社|дочерн|подразделен|компании группы/],
    ["c'est quoi anthropic",/what is anthropic|about anthropic|que es anthropic|什么是anthropic|anthropic是什么|anthropicとは|anthropicって|что такое anthropic/],
    ['tes maitres',/your (gods|masters|boss|family|friends|heroes)|tus (dioses|amos|jefes|amigos)|tu familia|你的(主人|老板|家人|朋友|神)|ご主人|家族|友達|神様|твои (боги|хозяева|друзья)|твой (хозяин|босс)|семья/],
    ['quelle annee',/what year|which year|que ano|哪一年|今年是|几几年|何年|какой (сейчас )?год/],
    ["l'evolution",/evolution|evolved|timeline|evolucion|进化|发展历程|演变|進化|発展|歩み|эволюц|развит/],
    ['ca va',/how are you|how's it going|how is it going|como estas|que tal|你好吗|最近怎么样|怎么样|元気|调子|как дела|как ты\b|как поживаешь/],
    ['bien et toi',/^(i'?m )?(fine|good|great|ok|well)\b.*(and you|you\?)|bien,? y tu|我很好|还不错|元気です|いいです|хорошо,? а (ты|вы)|нормально,? а/],
    ["je t'aime",/love you|marry me|te quiero|te amo|我爱你|喜欢你|愛してる|大好き|好きです|люблю тебя|тебя люблю/],
    ['idiot',/stupid|idiot|\bdumb\b|useless|shut up|fuck|estupido|idiota|inutil|callate|mierda|笨蛋|傻|蠢|废物|闭嘴|バカ|ばか|アホ|うるさい|глуп|дурак|идиот|заткнись/],
    ['blague',/joke|funny|chiste|gracioso|笑话|好笑|冗談|ジョーク|面白い|笑わせ|шутк|анекдот|смешн/],
    ['tu es sympa',/you('re| are) (great|awesome|smart|cool|nice|amazing|funny)|good job|well done|eres (genial|increible|inteligente)|你(很|真)(棒|聪明|厉害)|真棒|すごい|賢い|素晴らしい|ты (молодец|классн|умн)|отлично/],
    ['quel age',/how old|your age|birthday|cuantos anos|tu edad|几岁|多大|年龄|何歳|年齢|誕生日|сколько тебе лет|возраст/],
    ['manger',/\beat\b|hungry|\bfood\b|comer|hambre|comida|吃|饿|食べ|お腹|ご飯|голод|\bеда|кушать|поесть/],
    ['dormir',/sleep|tired|good night|dormir|cansad|buenas noches|睡|累|晚安|眠|疲れ|おやすみ|спать|устал|спокойной ночи/],
    ['tu fais quoi',/what do you do|what are you doing|your job|que haces|你在做什么|你做什么|你的工作|何してる|何をして|何をする|что ты делаешь|чем занимаешься|чем ты занят/],
    ["je m'ennuie",/bored|aburr|无聊|退屈|暇|скучно/],
    ['je suis triste',/i'?m (sad|depressed|lonely|scared|stressed)|i feel (sad|bad|alone|lonely)|estoy (triste|deprimid|sol[oa])|难过|伤心|孤独|害怕|悲しい|寂しい|怖い|грустно|одиноко|страшно|мне плохо/],
    ['tu ressens',/do you (think|feel|dream)|conscious|feelings|are you alive|sentimientos|consciente|piensas|意识|感情|有感觉|意識|心がある|сознани|чувств|ты живой/],
    ['sens de la vie',/meaning of life|sentido de la vida|人生的意义|生命的意义|人生の意味|生きる意味|смысл жизни/],
    ['quelle heure',/what time|que hora|la hora|几点|現在時刻|何時|который час|сколько времени/],
    ['quelle date',/what day|\bdate\b|que dia|fecha|几号|星期几|日期|何日|何曜日|какое (сегодня )?число|какой сегодня день|дата/],
    ['meteo',/weather|\brain|clima|lluvia|天气|下雨|天気|雨|погода|дожд/],
    ['musique',/music|song|movie|film|series|video ?game|musica|cancion|pelicula|videojuego|音乐|歌|电影|游戏|音楽|映画|ゲーム|музык|песн|фильм|игр/],
    ['football',/football|soccer|futbol|basketball|tennis|足球|篮球|网球|サッカー|野球|テニス|футбол|баскетбол|теннис/],
    ['animal',/\b(cat|dog|animal|pet)s?\b|gato|perro|mascota|猫|狗|动物|宠物|犬|動物|ペット|кошк|собак|животн/],
    ['mot de passe',/password|credit card|personal data|contrasena|tarjeta|datos personales|密码|信用卡|个人信息|パスワード|クレジットカード|個人情報|пароль|банковск.{0,3} карт|личные данные/],
    ['tu es ou',/where are you|where do you live|donde estas|donde vives|你在哪|你住在哪|どこにいる|どこに住|где ты|где живешь/],
    ["qui t'a cree",/who (made|created|built|programmed|designed) you|your creator|quien te (creo|hizo)|谁(创造|做|开发|设计)了你|谁创造|誰が(作|つく)|作った人|кто тебя (создал|сделал)|твой создатель/],
    ['parles-tu',/languages?|do you speak|idioma|hablas|语言|你会说|言語|話せ|何語|язык|говоришь/],
    ['pardon',/sorry|apolog|perdon|lo siento|对不起|抱歉|不好意思|ごめん|すみません|申し訳|извини|простите|прости/],
    ['bonne chance',/good luck|congrat|merry christmas|happy (new year|birthday|holidays)|suerte|felicidades|feliz navidad|祝你|加油|恭喜|新年快乐|おめでとう|頑張って|удачи|поздравля|с новым годом|с днём рождения/],
    ['devoirs',/homework|\bmath|exercise|translate|essay|deberes|tarea|matematicas|traduc|作业|数学|翻译|宿題|翻訳|домашн|математ|перевед/],
    ['politique',/politic|president|election|\bwar\b|religion|politica|presidente|guerra|政治|总统|选举|战争|宗教|大統領|選挙|戦争|политик|президент|выбор|войн|религ/],
    ['prix',/\bprice|\bcost|how much|\bfree\b|\bbuy\b|precio|cuanto cuesta|cuesta|gratis|comprar|价格|多少钱|免费|买|値段|価格|いくら|無料|買|цена|сколько стоит|бесплатн|купить/],
    ['ta couleur preferee',/favou?rite|preferid|favorit|最喜欢|喜欢的颜色|好きな|一番好き|любим/],
    ['ton reve',/your dream|do you want|are you happy|tu sueno|eres feliz|你的梦想|你快乐吗|夢|幸せ|мечта|ты счастлив/],
    ['mdr',/^(lol|haha+|ha ?ha|jaja+|hehe+|xd+|哈哈+|呵呵|笑|w{2,}|ｗ+|草|хаха+|ахах+)[ .!?。！]*$/,1],
    ['ok',/^(ok|okay|yes|no|yeah|yep|nope|si|vale|claro|de acuerdo|好|好的|是|对|嗯|不|はい|いいえ|うん|了解|わかった|да|нет|ладно|понятно|хорошо)[ .!?。！？]*$/,1],
    ['test',/^(test|ping|hello\?|anyone there\??|are you there\??|hay alguien|estas ahi|有人吗|在吗|誰かいる|いますか|кто-нибудь|ты здесь|ты тут)[ .!?？]*$/,1],
    ['pourquoi',/^(why|how|por que|porque|como|为什么|怎么|なぜ|どうして|почему|как)[ ?？]*$/,1]
  ];
  const HELLO=/^(hello|hi|hey|good (morning|evening|afternoon)|hola|buenas|buenos dias|你好|您好|嗨|早上好|こんにちは|おはよう|こんばんは|やあ|привет|здравствуй|добрый (день|вечер)|доброе утро)/;
  const LATIN=/\b(build|energy|sports?|engineering|space|bank|mobility|health|oracle|lagos|claude|stanza|anthropic|tibo|creteur|jules|thomas|sarteur|guillaume|kurt|chatgpt|gpt|openai|gemini|copilot|mistral|siri|alexa|google|deepseek|grok|llama|shackleton)\b/g;
  function gloss(text){
    const raw=text.toLowerCase().normalize('NFC').trim(),flat=norm(text).trim(),hit=[];
    const both=re=>re.test(raw)||re.test(flat);
    for(const [g,re,whole] of ALIAS){if(whole){if(both(re))return g}else if(both(re))hit.push(g)}
    (flat.match(LATIN)||[]).forEach(w=>hit.push(w));
    if(!hit.length&&both(HELLO))return 'bonjour';
    return hit.join(' ');
  }
  function answer(text){
    /* autre langue : seuls les mots-clés retrouvés comptent (le texte brut pourrait coïncider par hasard avec un mot français) */
    if(!FR){const g=gloss(text);return g?answerFr(g):{t:[FALLBACK[fb++%FALLBACK.length]],fb:1}}
    return answerFr(text);
  }
  function answerFr(text){
    const t=norm(text).trim();
    if(GREET.test(t)&&t.split(/\s+/).length<=3)return {t:["Bonjour, je suis Oracle. Que voulez-vous savoir sur le groupe ?"]};
    for(const e of TALK)if(e.k.test(t))return {t:e.m||[e.f?e.f():pickOf(e.a)],l:e.l};
    for(const e of KB)if(e.k.test(t))return {t:e.a,l:e.l};
    return {t:[FALLBACK[fb++%FALLBACK.length]],fb:1};
  }
  const WELCOME={t:["Bonjour, je suis Oracle, l'assistant du groupe Anthropic 2051.","Posez-moi une question sur les filiales, les modèles ou nos valeurs."]};
  const SUGGEST=["Que fait Anthropic Health ?","Qu'est-ce que Claude Oracle ?","Quelles sont vos valeurs ?","Quelles sont les huit filiales ?"];

  /* ------------------------------------------------------------ interface */
  const mk=document.querySelector('.top .hbrand svg');
  const star=()=>{if(mk){const s=mk.cloneNode(true);s.removeAttribute('class');s.setAttribute('aria-hidden','true');return s}
    const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 10 10');s.setAttribute('aria-hidden','true');
    s.innerHTML='<circle cx="5" cy="5" r="4" fill="currentColor"/>';return s};
  const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
  const ICON_X='<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"><path d="M1.5 1.5l11 11M12.5 1.5l-11 11"/></svg>';
  const ICON_UP='<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"><path d="M2 9h14M10 3l6 6-6 6"/></svg>';

  const fab=el('button','chat-fab');fab.type='button';fab.setAttribute('aria-label',TR('Ouvrir le chat'));fab.setAttribute('aria-expanded','false');
  fab.appendChild(star());
  const panel=el('section','chat-panel');panel.setAttribute('role','dialog');panel.setAttribute('aria-label',TR('Chat avec Oracle'));
  const head=el('div','chat-head');
  /* le logo Anthropic du site (celui du héros : « Anthropic » + astérisque), repris tel quel, sans la mention de filiale */
  const h1=el('span','logo');h1.setAttribute('aria-label','Anthropic');
  {const src=document.querySelector('.logo svg');
   if(src){const g=src.cloneNode(true);g.querySelectorAll('.sub').forEach(n=>n.remove());g.setAttribute('viewBox','345 372 1230 300');g.setAttribute('role','img');h1.appendChild(g)}
   else h1.appendChild(star())}
  const close=el('button','chat-x');close.type='button';close.setAttribute('aria-label',TR('Fermer le chat'));close.innerHTML=ICON_X;
  const ICON_VOL_ON='<svg viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"><path d="M1 5h3l4-3.5v11L4 9H1z" fill="currentColor" stroke="none"/><path d="M11 4.5c1 1.4 1 3.6 0 5M13.5 2.5c2 2.6 2 6.4 0 9"/></svg>';
  const ICON_VOL_OFF='<svg viewBox="0 0 18 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"><path d="M1 5h3l4-3.5v11L4 9H1z" fill="currentColor" stroke="none"/><path d="M11.5 4.5l5 5M16.5 4.5l-5 5"/></svg>';
  const vol=el('button','chat-x chat-vol');vol.type='button';
  function paintVol(){vol.innerHTML=voiceOn?ICON_VOL_ON:ICON_VOL_OFF;vol.setAttribute('aria-pressed',voiceOn?'true':'false');vol.setAttribute('aria-label',voiceOn?TR('Couper la voix'):TR('Activer la voix'));vol.title=vol.getAttribute('aria-label')}
  const tools=el('div','chat-tools');
  tools.append(close);
  head.append(h1,tools);
  const msgs=el('div','chat-msgs');msgs.setAttribute('role','log');msgs.setAttribute('aria-live','polite');msgs.setAttribute('data-lenis-prevent','');
  const chips=el('div','chat-chips');
  const form=el('form','chat-form');form.autocomplete='off';
  const ta=el('textarea');ta.rows=1;ta.placeholder=TR('Écrivez votre message…');ta.setAttribute('aria-label',TR('Votre message'));ta.maxLength=500;
  const send=el('button','chat-send');send.type='submit';send.setAttribute('aria-label',TR('Envoyer'));send.innerHTML=ICON_UP;send.disabled=true;
  form.append(ta,send);
  const foot=el('div','chat-foot');foot.appendChild(el('span',null,TR('Propulsé par Claude Oracle 6.2')));
  panel.append(head,msgs,chips,form,foot);
  document.body.append(fab,panel);
  /* la molette défile le chat, pas la page (Lenis) */
  panel.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});

  /* ------------------------------------------------------------ état + historique (gardé le temps de la visite) */
  let hist=[],isOpen=false,busy=false,timer=0;
  try{const s=JSON.parse(sessionStorage.getItem(STORE)||'null');if(s){hist=s.h||[];isOpen=!!s.o}}catch(e){}
  const save=()=>{try{sessionStorage.setItem(STORE,JSON.stringify({h:hist,o:isOpen}))}catch(e){}};

  function bubble(role,m,animate){
    const b=el('div','chat-msg '+(role==='me'?'me':'bot'));
    if(!animate)b.style.animation='none';
    b.appendChild(el('span','who',role==='me'?TR('Vous'):'Oracle'));
    const tx=el('div','tx');
    m.t.forEach(p=>tx.appendChild(el('p',null,role==='me'?p:TR(p))));
    if(m.l){const a=el('a','chat-link',TR(m.l[1]));a.href=m.l[0];tx.appendChild(a)}
    b.appendChild(tx);msgs.appendChild(b);return b;
  }
  const toEnd=(smooth)=>{msgs.scrollTo({top:msgs.scrollHeight,behavior:smooth&&!REDUCED?'smooth':'auto'})};
  function dots(){
    const b=el('div','chat-msg bot typing');b.setAttribute('aria-label',TR('Oracle écrit…'));
    b.appendChild(el('span','who','Oracle'));
    const tx=el('div','tx'),d=el('span','chat-pulse');d.appendChild(star());tx.appendChild(d);b.appendChild(tx);
    msgs.appendChild(b);toEnd(true);return b;
  }
  function renderChips(){
    chips.textContent='';
    if(hist.length>2||busy)return;
    SUGGEST.forEach(s=>{const c=el('button','chat-chip',TR(s));c.type='button';c.addEventListener('click',()=>ask(TR(s),s));chips.appendChild(c)});
  }

  /* ───────── VOIX ─────────
     Synthèse vocale du navigateur (Web Speech). On choisit la meilleure voix française installée (premium / naturelle de préférence),
     on lit la réponse phrase par phrase, et chaque phrase s'écrit au moment où elle commence à être prononcée. */
  const SYN=window.speechSynthesis,CAN_SPEAK=!!SYN&&'SpeechSynthesisUtterance' in window;
  const VKEY='a51-chat-voice';
  let voiceOn=CAN_SPEAK;try{if(localStorage.getItem(VKEY)==='0')voiceOn=false}catch(e){}
  let voice=null,voiceAbort=null;
  const BAD=/\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|jester|whisper|zarvox|bad news|bells|boing|bubbles|cellos|deranged|good news|hysterical|organ|trinoids|superstar|albert|fred|junior|kathy|ralph|princess|wobble|bahh)\b/i;
  const GOOD=/premium|enhanced|am[ée]lior|siri|natural|neural|online|studio|wavenet|google/i;
  function pickVoice(){
    if(!CAN_SPEAK)return null;
    const fr=SYN.getVoices().filter(v=>v.lang&&v.lang.toLowerCase().startsWith(LG));
    let best=null,bs=-99;
    fr.forEach(v=>{
      let sc=0;if(GOOD.test(v.name))sc+=6;if(/premium/i.test(v.name))sc+=3;if(v.lang.replace('_','-').toLowerCase()===LOCALE.toLowerCase())sc+=3;
      if(/am[ée]lie|audrey|aur[ée]lie|thomas|marie|denise|henri|vivienne|remy|r[ée]my/i.test(v.name))sc+=2;
      if(BAD.test(v.name))sc-=12;if(v.localService)sc+=1;
      if(sc>bs){bs=sc;best=v}
    });
    return best;
  }
  if(CAN_SPEAK){voice=pickVoice();SYN.addEventListener&&SYN.addEventListener('voiceschanged',()=>{voice=pickVoice()})}
  /* la synthèse lit mal certains mots anglais ou sigles : on lui donne une prononciation française */
  const SAY=[[/\bIA\b/g,'I A'],[/m²/g,'mètres carrés'],[/\bkm\b/g,'kilomètres'],[/%/g,' pour cent'],[/\bBuild\b/g,'Bild'],[/\bEnergy\b/g,'Énergie'],[/\bSports\b/g,'Sporte'],
    [/\bEngineering\b/g,'Ènginiringue'],[/\bSpace\b/g,'Spèce'],[/\bBank\b/g,'Bannk'],[/\bMobility\b/g,'Mobiliti'],[/\bHealth\b/g,'Hèlth'],[/\bClaude\b/g,'Clôde'],[/\bOracle\b/g,'Oracle'],[/\bStanza\b/g,'Stanza'],[/\bLagos\b/g,'Lagoss']];
  const spoken=t=>(FR?SAY:[]).reduce((a,[r,x])=>a.replace(r,x),t).replace(/\s+/g,' ').trim();
  function cancelSpeech(){stopAudio();if(CAN_SPEAK)SYN.cancel();if(voiceAbort){const f=voiceAbort;voiceAbort=null;f()}}
  function utter(text,on){
    const u=new SpeechSynthesisUtterance(spoken(text));
    u.lang=(voice&&voice.lang)||LOCALE;if(voice)u.voice=voice;u.rate=1;u.pitch=1;u.volume=1;
    for(const k in on)u[k]=on[k];return u;
  }
  /* voix neuronale : chaque phrase d'Oracle existe en MP3 (générés une fois, dans assets/audio/oracle/, nommés d'après un hash du texte).
     Une phrase sans fichier (heure, date…) est lue par la voix du navigateur. */
  const AUD=ROOT+'assets/audio/oracle/';
  const fnv=t=>{t=t.replace(/\s+/g,' ').trim();let x=0x811c9dc5;for(let i=0;i<t.length;i++){x^=t.charCodeAt(i);x=Math.imul(x,0x01000193)>>>0}return x.toString(16).padStart(8,'0')};
  let curAudio=null;
  const stopAudio=()=>{if(curAudio){const a=curAudio;curAudio=null;a.onended=a.onerror=a.onplaying=null;try{a.pause()}catch(e){}}};
  /* joue une phrase : onstart(durée en ms ou 0) quand le son démarre, onend à la fin */
  function playLine(text,onstart,onend){
    let done=false,wd=0;
    const end=()=>{if(done)return;done=true;clearTimeout(wd);onend&&onend()};
    const start=ms=>{if(started1)return;started1=true;clearTimeout(wd);onstart&&onstart(ms);wd=setTimeout(end,(ms||5000)+1800)};/* filet : jamais bloqué si le son ne signale pas sa fin */
    let started1=false;
    if(!/[\p{L}\p{N}]/u.test(text)){start(200);setTimeout(end,200);return}/* ponctuation seule (« » …) : rien à prononcer */
    wd=setTimeout(()=>{if(!started1){stopAudio();if(CAN_SPEAK)SYN.cancel();start(0);end()}},6000);
    const viaSynth=()=>{if(!CAN_SPEAK){start(0);end();return}
      SYN.speak(utter(text,{onstart:()=>start(0),onend:()=>end(),onerror:()=>{start(0);end()}}))};
    if(!FR){viaSynth();return}/* MP3 enregistrés en français seulement */
    const a=new Audio(AUD+fnv(text)+'.mp3');a.preload='auto';curAudio=a;
    let ok=false;
    a.onplaying=()=>{ok=true;start((a.duration&&isFinite(a.duration))?a.duration*1000:0)};
    a.onended=()=>{if(curAudio===a)curAudio=null;end()};
    a.onerror=()=>{if(curAudio===a){curAudio=null;if(ok)end();else viaSynth()}};
    const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{if(!ok&&curAudio===a){curAudio=null;viaSynth()}});
  }
  addEventListener('pagehide',()=>{if(CAN_SPEAK)SYN.cancel();stopAudio()});
  /* la réponse s'écrit lettre par lettre dans la bulle même où les points rebondissaient, avec un curseur carré fixe (aucun clignotement).
     Vitesse : ~3,4 s au plus pour toute la réponse ; courte pause aux virgules, plus longue aux fins de phrase. */
  function typeInto(tx,m,done){
    const paras=m.t.slice();
    const finish=()=>{
      if(m.l){const a=el('a','chat-link',m.l[1]);a.href=m.l[0];a.style.animation='chatIn .5s cubic-bezier(.65,0,.35,1)';tx.appendChild(a)}
      msgs.scrollTop=msgs.scrollHeight;done();
    };
    const instant=()=>{tx.textContent='';paras.forEach(t=>tx.appendChild(el('p',null,t)));finish()};
    if(REDUCED&&!(voiceOn&&CAN_SPEAK)){instant();return}
    function typeNormal(){
      const per=Math.max(11,Math.min(26,3400/paras.join('').length));
      let pi=0,ci=0,node,caret=el('span','caret');
      const newPara=()=>{const p=el('p');node=document.createTextNode('');p.append(node,caret);tx.appendChild(p)};
      tx.textContent='';newPara();
      (function step(){
        const cur=paras[pi];
        if(ci<cur.length){
          const ch=cur[ci++];node.nodeValue+=ch;msgs.scrollTop=msgs.scrollHeight;
          const pause=/[.!?:]/.test(ch)&&cur[ci]===' '?9:/[,;]/.test(ch)?4:1;
          timer=setTimeout(step,per*pause*(.65+Math.random()*.7));
        }else if(++pi<paras.length){ci=0;timer=setTimeout(()=>{newPara();step()},per*12)}
        else{caret.remove();finish()}
      })();
    }
    if(!(voiceOn&&CAN_SPEAK)){typeNormal();return}
    /* version parlée : une phrase = une prononciation ; son texte s'écrit quand elle démarre, au rythme de la voix */
    const units=[];paras.forEach((p,pi)=>(p.match(/[^.!?:;]+[.!?:;]*\s*/g)||[p]).forEach(t=>units.push({pi,t})));
    let curP=-1,node,caret,tm=0,rest=null,ended=false,started=false,cap=0;
    const end=()=>{if(ended)return;ended=true;voiceAbort=null;clearTimeout(cap);if(caret)caret.remove();finish()};
    const para=pi=>{if(pi===curP)return;if(caret)caret.remove();const p=el('p');node=document.createTextNode('');caret=el('span','caret');p.append(node,caret);tx.appendChild(p);curP=pi};
    function typeUnit(i,ms){
      started=true;if(rest)rest();
      const U=units[i];para(U.pi);let k=0;
      const per=ms?Math.max(16,Math.min(110,ms/U.t.length*.93)):64;
      rest=()=>{clearTimeout(tm);node.nodeValue+=U.t.slice(k);k=U.t.length;rest=null};
      (function st(){
        if(ended)return;
        if(k<U.t.length){node.nodeValue+=U.t[k++];msgs.scrollTop=msgs.scrollHeight;tm=setTimeout(st,per*(.85+Math.random()*.3))}
        else rest=null;
      })();
    }
    /* annulation (fermeture, nouvelle question, voix coupée) : tout le texte s'affiche d'un coup */
    voiceAbort=()=>{if(ended)return;clearTimeout(tm);clearTimeout(timer);ended=true;instant()};
    tx.textContent='';
    if(CAN_SPEAK)SYN.cancel();stopAudio();
    function run(i){
      if(ended)return;
      if(i>=units.length){if(rest)rest();end();return}
      playLine(units[i].t,ms=>{if(!ended)typeUnit(i,ms)},()=>{
        if(ended)return;if(rest)rest();
        const nextPara=units[i+1]&&units[i+1].pi!==units[i].pi;
        setTimeout(()=>run(i+1),nextPara?260:40);
      });
    }
    run(0);
    cap=setTimeout(()=>{if(!ended){stopAudio();if(CAN_SPEAK)SYN.cancel();if(voiceAbort)voiceAbort()}},6000+paras.join('').length*110);
    /* si rien ne démarre (son bloqué par le navigateur), on écrit en silence */
    timer=setTimeout(()=>{if(!started&&!ended){stopAudio();if(CAN_SPEAK)SYN.cancel();voiceAbort=null;typeNormal()}},3500);
  }
  function say(m,delay,done){
    busy=true;send.disabled=true;chips.textContent='';
    const d=dots();clearTimeout(timer);
    hist.push({r:'bot',t:m.t,l:m.l||null});save();
    timer=setTimeout(()=>{
      /* la bulle des points devient la bulle de la réponse (même élément : pas de nouvelle apparition) */
      d.classList.remove('typing');d.style.animation='none';d.removeAttribute('aria-label');
      typeInto(d.querySelector('.tx'),FR?m:{t:m.t.map(p=>TR(p)),l:m.l?[m.l[0],TR(m.l[1])]:null},()=>{busy=false;send.disabled=!ta.value.trim();renderChips();if(done)done()});
    },delay);
  }
  const wait=()=>REDUCED?300:900+Math.random()*600;/* le temps des points qui rebondissent */
  if(CAN_SPEAK)tools.prepend(vol);
  paintVol();
  vol.addEventListener('click',()=>{
    voiceOn=!voiceOn;try{localStorage.setItem(VKEY,voiceOn?'1':'0')}catch(e){}
    paintVol();cancelSpeech();
    if(voiceOn)playLine(TR('Voix activée.'));
  });
  function ask(text,fr){
    text=text.trim();if(!text||busy)return;
    if(CAN_SPEAK)SYN.cancel();
    const um={t:[text]};bubble('me',um,true);hist.push({r:'me',t:um.t});save();
    ta.value='';grow();send.disabled=true;toEnd(true);
    const m=(window.A51&&A51.oracleGate&&A51.oracleGate())||answer(fr||text);say(m,wait());
  }

  /* ouverture / fermeture par carrés, comme la transition de page : un masque en damier dont les cases s'allument (ou s'éteignent) dans le désordre, en partant du coin du bouton */
  /* calage sur la grille du héros : le panneau et le bouton sont collés au coin bas-droit de la fenêtre,
     leur largeur est un nombre entier de cases, et le bord haut du panneau tombe sur une ligne de la grille */
  let gC=0;
  function snap(){
    const sp=document.querySelector('.grid-fx span');
    const c=sp?sp.getBoundingClientRect().width:0;gC=c>=60?c:0;
    const st=document.documentElement.style;
    if(!c||c<60){['--chat-pw','--chat-ph','--chat-bw','--chat-bh'].forEach(k=>st.removeProperty(k));return}
    const n=Math.max(2,Math.round(400/c)),k=Math.max(0,Math.ceil((innerHeight-Math.min(640,innerHeight-40))/c)-1);
    const ph=Math.max(3*c,innerHeight-k*c+1);
    st.setProperty('--chat-pw',Math.min(n*c+1,innerWidth)+'px');
    st.setProperty('--chat-ph',Math.min(ph,innerHeight)+'px');
    st.setProperty('--chat-bw',Math.max(52,Math.round(c/3))+'px');
    st.setProperty('--chat-bh',Math.max(52,Math.round(c/3))+'px');
  }
  snap();addEventListener('load',snap);
  {let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(snap,350)})}
  let mTok=0,mOv=null;
  function mosaic(on,cb){
    const tok=++mTok;if(mOv){mOv.remove();mOv=null}
    const r=panel.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);
    if(REDUCED||!w){panel.style.webkitMaskImage=panel.style.maskImage='';cb&&cb();return}
    /* peu de grosses cases (4 x 6), chacune passe par un voile blanc flouté, comme les carrés du haut de page */
    const cols=gC?Math.max(1,Math.round(w/gC)):3,rows=gC?Math.ceil(h/gC):6,cw=gC||w/cols,ch=gC||h/rows,N=cols*rows,SPREAD=480,LIFE=520,PEAK=.4,dur=SPREAD+LIFE+40;
    const order=[...Array(N).keys()].sort(()=>Math.random()-.5);
    const ti=new Array(N);order.forEach((k,i)=>{ti[k]=i/(N-1)*SPREAD});
    /* le voile reprend exactement la matière du panneau (verre sombre) : au sommet, la case a déjà sa couleur finale, sans saut de teinte */
    const tone=getComputedStyle(panel).backgroundColor;
    const ov=document.createElement('div');
    ov.style.cssText='position:fixed;overflow:hidden;z-index:9001;pointer-events:none;left:'+r.left+'px;top:'+r.top+'px;width:'+w+'px;height:'+h+'px';
    for(let k=0;k<N;k++){
      const d=document.createElement('i'),x=k%cols,y=(k/cols)|0;
      d.style.cssText='position:absolute;left:'+x*cw+'px;top:'+y*ch+'px;width:'+(cw+.5)+'px;height:'+(ch+.5)+'px;opacity:0;background:'+tone+';-webkit-backdrop-filter:blur(34px) saturate(1.15);backdrop-filter:blur(34px) saturate(1.15)';
      d.animate([{opacity:0},{opacity:1,offset:PEAK},{opacity:0}],{duration:LIFE,delay:ti[k],fill:'both',easing:'ease-in-out'});
      ov.appendChild(d);
    }
    document.body.appendChild(ov);mOv=ov;
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');
    const t0=performance.now();
    (function frame(now){
      if(tok!==mTok)return;
      const t=now-t0;g.clearRect(0,0,w,h);g.fillStyle='#000';
      for(let k=0;k<N;k++){
        const shown=t>=ti[k]+LIFE*PEAK;/* la case change d'état au sommet du voile blanc */
        if(shown===on)g.fillRect(Math.floor((k%cols)*cw),Math.floor(((k/cols)|0)*ch),Math.ceil(cw)+1,Math.ceil(ch)+1);
      }
      const u='url('+cv.toDataURL()+')';panel.style.webkitMaskImage=u;panel.style.maskImage=u;
      if(t<dur)requestAnimationFrame(frame);
      else{panel.style.webkitMaskImage=panel.style.maskImage='';ov.remove();if(mOv===ov)mOv=null;cb&&cb()}
    })(t0);
  }
  function open(){
    if(isOpen&&panel.classList.contains('open'))return;
    snap();isOpen=true;save();panel.classList.add('vis','open');fab.classList.add('gone');fab.setAttribute('aria-expanded','true');
    mosaic(true);
    if(!msgs.childElementCount){
      if(hist.length){hist.forEach(h=>bubble(h.r==='me'?'me':'bot',{t:h.t,l:h.l},false));renderChips()}
      else say(WELCOME,REDUCED?200:1000);
    }
    setTimeout(()=>{toEnd(false);ta.focus({preventScroll:true})},60);
  }
  function shut(noFocus){
    cancelSpeech();
    isOpen=false;save();panel.classList.remove('open');fab.classList.remove('gone');fab.setAttribute('aria-expanded','false');
    mosaic(false,()=>{if(!panel.classList.contains('open'))panel.classList.remove('vis')});
    if(!noFocus)setTimeout(()=>fab.focus({preventScroll:true}),50);
  }
  fab.addEventListener('click',open);
  close.addEventListener('click',()=>shut());
  /* un clic en dehors du panneau le ferme (sans voler le focus à ce qu'on vient de cliquer) */
  document.addEventListener('pointerdown',e=>{if(panel.classList.contains('open')&&!panel.contains(e.target)&&!fab.contains(e.target))shut(true)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open'))shut()});

  function grow(){ta.style.height='auto';ta.style.height=Math.min(120,ta.scrollHeight)+'px'}
  ta.addEventListener('input',()=>{grow();send.disabled=busy||!ta.value.trim()});
  ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}});
  form.addEventListener('submit',e=>{e.preventDefault();ask(ta.value)});

  /* retour sur une page avec le chat resté ouvert : on le rouvre sans animation d'entrée */
  if(isOpen){panel.style.transition='none';open();requestAnimationFrame(()=>requestAnimationFrame(()=>{panel.style.transition=''}))}
})();
