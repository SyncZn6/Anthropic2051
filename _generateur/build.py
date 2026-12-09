#!/usr/bin/env python3
"""Génère le site fictif « Anthropic 2051 » (exercice scolaire, non affilié à Anthropic).
Lancer : python3 build.py   → écrit ../index.html et ../filiales/*.html
"""
import os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD_APP = "https://claude.ai/artifact/15TCnoQZzWzJJTeigfrxev"

AST = ("M1491.84,462.65l67.55-14.65q-.66-7.24-2.35-14.15l-60.35,11.56,40.7-50.4c-5.23-6.26-11.25-11.83-17.89-16.6l-41.75,51.71,11.91-66.1c-5.54-1.56-11.27-2.66-17.16-3.21l-7.37,74.4-33.47-69.48c-6.74,2.34-13.13,5.4-19.1,9.11l32.66,60.62-53.52-43.17c-4.24,4.7-8.01,9.82-11.26,15.28l66.97,47.07-80.01-7.42c-.31,3.15-.48,6.35-.48,9.59,0,4.86.37,9.64,1.07,14.31l80.14-7.5,15.66,15.78-15.48,72.67c4.91.77,9.93,1.18,15.06,1.18,3.23,0,6.42-.17,9.57-.48l-1.25-68.27,36.59,57.65c4.74-2.5,9.25-5.38,13.49-8.61l-31.39-47.1,43.92,35.69q2.86-3.11,5.44-6.47l-48.63-45,64.09,15.64c1.98-6.17,3.36-12.61,4.06-19.26L1491.84,462.65Z")
import re as _re
AST_ONLY = _re.search(r' d="(M[^"]+)"', open(os.path.join(ROOT, "assets/logos/LOGO.svg")).read()).group(1)

def logo(sub=None, cls="", h=None):
    vb = "345 372 1230 392" if sub else "345 372 1230 300"
    st = f' style="height:{h}"' if h else ""
    s = f'<text transform="translate(363 719.19)" class="sub" font-size="111.45">{html.escape(sub)}</text>' if sub else ""
    return (f'<span class="logo {cls}"{st} aria-label="Anthropic{(" " + sub) if sub else ""}"><svg viewBox="{vb}" role="img">'
            f'<text transform="translate(360.61 614.29)" font-size="216.98"><tspan x="0" y="0">A</tspan>'
            f'<tspan x="168.05" y="0" letter-spacing="-.02em">n</tspan><tspan x="294.77" y="0">thropic</tspan></text>'
            f'{s}<path class="ast" d="{AST}"/></svg></span>')

def star(cls="a"):
    return f'<svg class="{cls}" viewBox="560 150 830 800"><path fill="currentColor" d="{AST_ONLY}"/></svg>'

# ---------- icônes au trait (esprit ref 1) ----------
def ico(k):
    import math
    P = []
    if k == "build":
        def box(x, y, w, d, h):
            # boîte isométrique
            a = (x, y); b = (x + w, y + w * .5); c = (x + w - d, y + w * .5 + d * .5); e = (x - d, y + d * .5)
            pts = lambda q: " ".join(f"{p[0]:.1f},{p[1]:.1f}" for p in q)
            up = lambda p: (p[0], p[1] - h)
            return (f'<polygon points="{pts([up(a), up(b), up(c), up(e)])}"/>'
                    f'<polyline points="{pts([up(e), e, c, b, up(b)])}"/><line x1="{c[0]}" y1="{c[1]}" x2="{c[0]}" y2="{c[1]-h}"/>')
        P.append(box(70, 70, 60, 40, 18)); P.append(box(74, 52, 46, 30, 26)); P.append(box(80, 26, 30, 20, 40))
        for i in range(1, 6): P.append(f'<line x1="{60+i*4}" y1="{91-i*2+i*0}" x2="{60+i*4}" y2="{70}" stroke-dasharray="2 3"/>')
    elif k == "energy":
        pts = " ".join(f"{x},{60 - 26*math.sin(x/160*math.pi*4):.1f}" for x in range(0, 161, 4))
        P.append(f'<polyline points="{pts}"/>')
        pts2 = " ".join(f"{x},{60 + 26*math.sin(x/160*math.pi*4):.1f}" for x in range(0, 161, 4))
        P.append(f'<polyline points="{pts2}" stroke-dasharray="3 3"/>')
        for x in range(10, 160, 20): P.append(f'<circle cx="{x}" cy="60" r="7"/>')
    elif k == "sports":
        for i in range(6): P.append(f'<rect x="{10+i*7}" y="{18+i*7}" width="{140-i*14}" height="{84-i*14}" rx="{42-i*7}"/>')
        P.append('<line x1="80" y1="18" x2="80" y2="60"/>')
    elif k == "engineering":
        P.append('<line x1="0" y1="86" x2="160" y2="86"/><line x1="0" y1="92" x2="160" y2="92"/>')
        for tx in (45, 115): P.append(f'<line x1="{tx}" y1="14" x2="{tx}" y2="110"/><line x1="{tx+5}" y1="14" x2="{tx+5}" y2="110"/>')
        P.append('<path d="M0,40 Q20,60 45,14 Q80,90 120,14 Q140,60 160,40"/>')
        for x in range(8, 160, 8): P.append(f'<line x1="{x}" y1="86" x2="{x}" y2="{60}" stroke-dasharray="1 2"/>')
    elif k == "space":
        P.append('<circle cx="80" cy="60" r="26"/><circle cx="80" cy="60" r="26" stroke-dasharray="1 3" transform="scale(1 .3) translate(0 140)"/>')
        P.append('<ellipse cx="80" cy="60" rx="74" ry="20" transform="rotate(-18 80 60)"/><ellipse cx="80" cy="60" rx="56" ry="44" transform="rotate(30 80 60)" stroke-dasharray="3 3"/>')
        P.append('<circle cx="146" cy="42" r="4"/><circle cx="40" cy="22" r="3"/>')
    elif k == "bank":
        P.append('<defs><clipPath id="cb"><circle cx="66" cy="66" r="34"/></clipPath></defs>')
        P.append('<circle cx="66" cy="66" r="34"/><circle cx="94" cy="66" r="34"/><circle cx="80" cy="40" r="34"/>')
        P.append('<g clip-path="url(#cb)">' + "".join(f'<line x1="{x}" y1="0" x2="{x-40}" y2="120"/>' for x in range(80, 140, 5)) + '</g>'.replace('<g clip-path','<g clip-path'))
    elif k == "mobility":
        nodes = [(12, 60), (44, 34), (44, 86), (80, 60), (116, 30), (116, 90), (148, 60)]
        for a, b in [(0,1),(0,2),(1,3),(2,3),(3,4),(3,5),(4,6),(5,6),(1,4),(2,5)]:
            P.append(f'<line x1="{nodes[a][0]}" y1="{nodes[a][1]}" x2="{nodes[b][0]}" y2="{nodes[b][1]}"/>')
        for x, y in nodes: P.append(f'<circle cx="{x}" cy="{y}" r="9" fill="var(--bg)"/>')
    elif k == "health":
        a = " ".join(f"{x},{60+30*math.sin(x/160*math.pi*3):.1f}" for x in range(0, 161, 3))
        b = " ".join(f"{x},{60-30*math.sin(x/160*math.pi*3):.1f}" for x in range(0, 161, 3))
        P.append(f'<polyline points="{a}"/><polyline points="{b}"/>')
        for x in range(6, 160, 9):
            y = 30*math.sin(x/160*math.pi*3); P.append(f'<line x1="{x}" y1="{60+y:.1f}" x2="{x}" y2="{60-y:.1f}" stroke-dasharray="2 2"/>')
    return f'<svg viewBox="0 0 160 120">{"".join(P)}</svg>'

# ---------- contenu (fictif, 2051) ----------
F = [
 dict(k="build", name="Build", field="build", img="villa.jpg",
  short="Votre terrain, ses dimensions, et des centaines de bâtiments possibles en quelques secondes.",
  h1=("Votre terrain.", "Mille bâtiments possibles."),
  lead="Anthropic Build conçoit des villas, des immeubles et des tours de façon procédurale, à partir des seules dimensions d'une parcelle.",
  svc=[("Terrain → projet", "Largeur, profondeur, recul, orientation : le système génère des volumes conformes et une fiche projet complète."),
       ("Programmes", "Villa, immeuble ou tour, du studio à 120 niveaux, avec toitures, végétation et services intégrés."),
       ("Chantier robotisé", "Chaque projet validé est transmis aux unités de construction autonomes de la filiale.")],
  nums=[("1,2", "M", "logements conçus"), ("38", "", "pays équipés"), ("−64", "%", "carbone par m²"), ("90", "s", "terrain → esquisse")],
  quote=("Nous ne dessinons plus un bâtiment. Nous dessinons les règles qui en font naître mille, et nous choisissons ensemble.", "Direction de la conception, Anthropic Build")),
 dict(k="energy", name="Energy", field="energy",
  short="Des réseaux électriques qui s'équilibrent seuls, du toit solaire à la centrale de fusion.",
  h1=("L'énergie,", "pilotée au watt près."),
  lead="Anthropic Energy prévoit, stocke et distribue l'électricité de 400 millions de foyers en temps réel, sans gaspillage.",
  svc=[("Réseaux autonomes", "Chaque quartier équilibre sa production et sa consommation à la seconde."),
       ("Fusion compacte", "Pilotage des plasmas des réacteurs de nouvelle génération."),
       ("Stockage saisonnier", "L'été finance l'hiver : batteries, hydrogène et chaleur sous terre.")],
  nums=[("400", "M", "foyers raccordés"), ("100", "%", "renouvelable"), ("−31", "%", "pertes réseau"), ("12", "", "réacteurs suivis")],
  quote=("La meilleure centrale est celle qu'on n'a pas besoin de construire.", "Anthropic Energy")),
 dict(k="sports", name="Sports", field="sports", img="cycliste.jpg", light=True,
  short="Un entraîneur qui connaît votre corps mieux qu'un chronomètre, et qui sait quand vous dire de ralentir.",
  h1=("Aller plus loin,", "sans se blesser."),
  lead="Anthropic Sports accompagne les athlètes, des clubs amateurs aux Jeux, avec une préparation qui s'adapte chaque jour.",
  svc=[("Coach personnel", "Un plan d'entraînement qui se réécrit après chaque séance, selon la fatigue et le sommeil."),
       ("Biomécanique", "Analyse du geste image par image pour prévenir les blessures."),
       ("Stades vivants", "Gestion des flux, de l'énergie et du confort des enceintes sportives.")],
  nums=[("27", "M", "athlètes suivis"), ("−42", "%", "blessures"), ("2048", "", "Jeux partenaires"), ("24/7", "", "accompagnement")],
  quote=("Le record ne vaut rien si le corps ne suit plus le lendemain.", "Anthropic Sports")),
 dict(k="engineering", name="Engineering", field="engineering",
  short="Ponts, usines, robots : des systèmes complexes conçus, testés et entretenus avec leur jumeau numérique.",
  h1=("Concevoir l'impossible,", "puis le vérifier."),
  lead="Anthropic Engineering conçoit des ouvrages et des machines avec un jumeau numérique qui les suit toute leur vie.",
  svc=[("Jumeaux numériques", "Chaque ouvrage a son double, mis à jour par des milliers de capteurs."),
       ("Robotique", "Des bras et des engins qui travaillent aux côtés des équipes, en sécurité."),
       ("Maintenance prédictive", "On répare la pièce trois semaines avant qu'elle ne casse.")],
  nums=[("18 000", "", "ouvrages suivis"), ("99,98", "%", "disponibilité"), ("3", "sem.", "d'anticipation"), ("54", "", "pays")],
  quote=("Un ouvrage n'est jamais fini : il continue d'apprendre.", "Anthropic Engineering")),
 dict(k="space", name="Space", field="space",
  short="Logistique orbitale, habitats lunaires et observation de la Terre pour les décisions d'ici-bas.",
  h1=("Regarder plus haut,", "pour mieux voir ici."),
  lead="Anthropic Space opère des satellites d'observation, la logistique entre les stations et les premiers habitats lunaires.",
  svc=[("Observation", "Climat, forêts, océans : un état de la planète mis à jour toutes les heures."),
       ("Logistique orbitale", "Ravitaillement et nettoyage des orbites basses."),
       ("Habitats", "Conception procédurale des modules de la base lunaire Shackleton.")],
  nums=[("2 400", "", "satellites"), ("1", "h", "rafraîchissement"), ("6", "", "modules lunaires"), ("0", "", "débris ajoutés")],
  quote=("Chaque image prise là-haut doit servir quelqu'un en bas.", "Anthropic Space")),
 dict(k="bank", name="Bank", field="bank",
  short="Une banque qui explique chacune de ses décisions, en clair, à chacun de ses clients.",
  h1=("Votre argent,", "expliqué simplement."),
  lead="Anthropic Bank conseille, prête et gère l'épargne avec une règle : aucune décision sans explication lisible.",
  svc=[("Conseil transparent", "Chaque recommandation est justifiée, comparée et réversible."),
       ("Crédit équitable", "Des décisions auditées en continu contre les biais."),
       ("Épargne utile", "Placez dans les projets des autres filiales du groupe, au choix.")],
  nums=[("62", "M", "clients"), ("0", "€", "frais cachés"), ("100", "%", "décisions expliquées"), ("31", "", "pays")],
  quote=("La confiance se mérite une explication à la fois.", "Anthropic Bank")),
 dict(k="mobility", name="Mobility", field="mobility",
  short="Navettes autonomes, fret et réseaux urbains qui s'organisent pour que la ville respire.",
  h1=("Moins de trafic,", "plus de ville."),
  lead="Anthropic Mobility orchestre navettes autonomes, vélos, trains et fret pour que chaque trajet soit le plus court et le plus sobre.",
  svc=[("Navettes autonomes", "À la demande, partagées, et sans attente de plus de quatre minutes."),
       ("Fret", "Des marchandises qui voyagent la nuit, groupées, sans camion vide."),
       ("Urbanisme", "Des rues rendues aux piétons grâce à la simulation des flux.")],
  nums=[("140", "", "villes"), ("−58", "%", "voitures en ville"), ("4", "min", "attente max."), ("0", "", "accident mortel en 2050")],
  quote=("La meilleure route est celle qu'on rend aux habitants.", "Anthropic Mobility")),
 dict(k="health", name="Health", field="health",
  short="Diagnostic, recherche de traitements et soins à domicile, toujours sous le regard d'un médecin.",
  h1=("Soigner plus tôt,", "soigner chacun."),
  lead="Anthropic Health aide les soignants à diagnostiquer plus tôt et accélère la recherche de nouveaux traitements.",
  svc=[("Diagnostic", "Un deuxième avis instantané pour chaque médecin, partout dans le monde."),
       ("Recherche", "Des molécules candidates proposées en semaines plutôt qu'en années."),
       ("Soin à domicile", "Un suivi discret qui prévient l'équipe soignante au bon moment.")],
  nums=[("3,1", "Md", "consultations assistées"), ("214", "", "traitements découverts"), ("9", "ans", "d'espérance de vie gagnés"), ("100", "%", "validé par un médecin")],
  quote=("La machine propose, le soignant décide, le patient comprend.", "Anthropic Health")),
]
for i, f in enumerate(F): f["n"] = f"{i+1:03d}"

def head(title, depth, solid=False):
    p = "../" * depth
    return f"""<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="Concept fictif d'exercice scolaire : le groupe Anthropic imaginé en 2051. Non affilié à Anthropic.">
<link rel="stylesheet" href="{p}assets/css/site.css"></head><body{' data-solid="1"' if solid else ''}>"""

def topbar(depth, dark=True):
    p = "../" * depth
    return f"""
<header class="top {'on-dark' if dark else ''}">
  <nav class="left cap"><a class="u" href="{p}index.html#filiales">↳ Filiales</a><a href="{p}index.html#groupe">Groupe</a><a href="{p}index.html#valeurs">Valeurs</a><a href="{p}index.html#histoire">2021–2051</a></nav>
  <a class="brand" href="{p}index.html">{logo(h="34px")}</a>
  <div class="right cap"><span class="clock"></span></div>
</header>
<button class="menu-pill cap" data-menu>Menu <i></i></button>
<div class="overlay">
  <span class="close cap" data-menu>Fermer ✕</span>
  <div class="side"><div>{logo(h="42px", cls="orange")}</div><p>Le groupe Anthropic en 2051 : une même recherche sur une IA sûre et utile, huit filiales pour la mettre au service du monde réel.</p><p class="cap fict">Concept fictif · non affilié à Anthropic</p></div>
  <ol>{"".join(f'<li><a href="{p}filiales/{f["k"]}.html"><small>{f["n"]}</small>{f["name"]}</a></li>' for f in F)}</ol>
</div>"""

def footer(depth):
    p = "../" * depth
    return f"""
<footer data-dark>
  <div class="cols">
    <div><h5>Lettre du groupe</h5><p style="max-width:320px;color:#aaa">Une fois par mois, ce que nos huit filiales ont appris.</p>
      <form class="news" onsubmit="return false"><input placeholder="votre adresse" aria-label="adresse"><button class="cap" style="background:none;border:0;color:#fff;cursor:pointer">S'inscrire →</button></form></div>
    <div><h5>Filiales</h5><ul>{"".join(f'<li><a href="{p}filiales/{f["k"]}.html">{f["name"]}</a></li>' for f in F[:4])}</ul></div>
    <div><h5>&nbsp;</h5><ul>{"".join(f'<li><a href="{p}filiales/{f["k"]}.html">{f["name"]}</a></li>' for f in F[4:])}</ul></div>
    <div><h5>Groupe</h5><ul><li><a href="{p}index.html#groupe">Mission</a></li><li><a href="{p}index.html#valeurs">Valeurs</a></li><li><a href="{p}index.html#histoire">Histoire</a></li><li><a href="{BUILD_APP}" target="_blank">Outil Build ↗</a></li></ul></div>
  </div>
  <a class="big" href="{p}index.html">{logo()}</a>
  <div class="legal"><span>© 2051 Anthropic Group · Paris · San Francisco · Lagos · Séoul</span><span class="fict">Concept fictif réalisé pour un exercice scolaire · non affilié à Anthropic</span></div>
</footer>
<script src="{p}assets/js/site.js"></script></body></html>"""

def index():
    subs = "".join(f"""
    <a class="sub reveal" href="filiales/{f['k']}.html"><span class="n">{f['n']}</span><div class="ico">{ico(f['k'])}</div>
      <h3>{f['name']} {star()}</h3><p>{f['short']}</p><span class="go cap">Découvrir →</span></a>""" for f in F)
    vals = [("Sûre.", "La sécurité n'est pas une option : chaque système est testé avant de toucher le monde réel.", "asterisk"),
            ("Utile.", "Une intelligence ne vaut que par ce qu'elle rend possible : un toit, un soin, un trajet.", "build"),
            ("Honnête.", "Nos systèmes disent ce qu'ils savent, ce qu'ils ignorent, et pourquoi ils décident.", "health"),
            ("Sobre.", "Chaque calcul a un coût pour la planète. Nous le mesurons et nous le réduisons.", "energy"),
            ("Humaine.", "Une personne garde toujours la décision finale. Toujours.", "mobility")]
    vl = "".join(f'<li data-mode="{m}"{" class=on" if i==0 else ""}><h4>{t}</h4><p>{d}</p></li>' for i, (t, d, m) in enumerate(vals))
    return head("Anthropic · 2051", 0) + topbar(0) + f"""
<section class="hero" data-dark>
  <img src="assets/img/villa.jpg" alt="Villa en verre posée sur une colline au coucher du soleil">
  <div class="grid-fx" data-cols="9" data-n="3" data-fixed="22,32,41"></div>
  <div class="mark" style="left:13.8%;top:21%;height:clamp(60px,9vw,140px)">{logo(h="100%")}</div>
  <div class="foot"><h1 class="display">L'intelligence qui construit le monde réel.</h1>
    <div style="display:flex;flex-direction:column;gap:18px;align-items:flex-end"><p>En 2051, le groupe Anthropic réunit huit filiales autour d'une même recherche : une IA sûre, utile et honnête.</p><span class="scroll-hint cap"><i></i>Défiler</span></div></div>
</section>

<section id="groupe">
  <div class="intro">
    <h2 class="display reveal">Une intelligence.<br>Huit façons de servir le monde.</h2>
    <div class="r reveal"><p>Nous ne vendons pas de l'intelligence artificielle. Nous construisons, soignons, transportons et éclairons, avec elle, et sous le contrôle de celles et ceux qu'elle sert.</p>
      <a class="pill" href="#filiales">Nos filiales <span class="dot">↘</span></a></div>
  </div>
  <div class="tag cap" id="filiales"><span>/ Filiales</span><span class="mute">008</span></div>
  <div class="subs">{subs}</div>
</section>

<section class="values" id="valeurs">
  <div class="l"><p class="lead">Cinq principes, les mêmes depuis 2021, appliqués à chaque filiale.</p>
    <div class="ph" data-field="asterisk"><canvas data-cell="3" data-scale=".5"></canvas></div><span class="cap mute">Nos principes</span></div>
  <div><ul class="vlist">{vl}</ul><div style="margin-top:44px"><a class="pill" href="#histoire">Notre histoire <span class="dot">›</span></a></div></div>
</section>

<section class="feature dark" data-dark>
  <canvas class="field" data-field="build" data-ox=".64" data-oy=".58" data-scale=".36"></canvas><div class="rail"></div>
  <div class="t">{logo(sub="build", h="56px")}<span class="cap" style="color:#888">Filiale 001 · outil en ligne</span></div>
  <div></div>
  <div class="b"><div><h2>Votre terrain.<em>Mille bâtiments possibles.</em></h2>
      <p style="margin-top:22px">Entrez la largeur, la profondeur et le recul de votre parcelle. Anthropic Build génère villas, immeubles et tours conformes, avec leur fiche projet.</p></div>
    <div style="display:flex;flex-direction:column;gap:28px;align-items:flex-end">
      <div class="specs"><span><b>1 000 m</b>de terrain max.</span><span><b>120</b>niveaux</span><span><b>90 s</b>par esquisse</span></div>
      <div class="btns"><a class="btn o" href="{BUILD_APP}" target="_blank">Ouvrir l'outil ↗</a><a class="btn" href="filiales/build.html">La filiale</a></div></div></div>
</section>

<section class="split">
  <div class="img"><img src="assets/img/cycliste.jpg" alt="Cycliste en plein effort">
    <div class="grid-fx darkline" data-cols="5" data-n="4" data-fixed="6,11,15,21"></div>
    <div class="mark" style="left:46%;top:36%;height:clamp(50px,7vw,110px)">{logo(sub="sports", h="100%", cls="orange")}</div></div>
  <div class="txt"><span class="cap mute">Filiale 003 · Sports</span>
    <div><h2 class="display reveal">Aller plus loin,<br>sans se blesser.</h2>
      <p style="max-width:360px;margin-top:24px;font-size:16px">Un entraîneur qui connaît votre corps mieux qu'un chronomètre, et qui sait quand vous dire de ralentir.</p></div>
    <a class="pill" href="filiales/sports.html">Anthropic Sports <span class="dot">›</span></a></div>
</section>

<section style="padding-top:120px">
  <div class="tag cap"><span>/ Le groupe en 2051</span><span class="mute">chiffres au 1er janvier</span></div>
  <div class="nums"><div class="reveal"><span class="cap mute">Filiales</span><b>8</b>sur cinq continents</div>
    <div class="reveal"><span class="cap mute">Collaborateurs</span><b>214 000<sup>*</sup></b>humains, avant tout</div>
    <div class="reveal"><span class="cap mute">Énergie</span><b>100<sup>%</sup></b>renouvelable depuis 2039</div>
    <div class="reveal"><span class="cap mute">Décisions</span><b>0</b>sans contrôle humain</div></div>
</section>

<section class="time" id="histoire">
  <div><h2 class="display">Trente ans<br><span class="serif" style="font-weight:300">d'une même idée.</span></h2></div>
  <ol>
    <li class="reveal"><b>2021</b><p>Fondation. Une équipe de recherche consacrée à la sécurité de l'intelligence artificielle.</p></li>
    <li class="reveal"><b>2033</b><p>Création d'Anthropic Energy et d'Anthropic Health, premières filiales au contact du monde physique.</p></li>
    <li class="reveal"><b>2038</b><p>Anthropic Build livre son premier quartier conçu de façon procédurale, à Lagos.</p></li>
    <li class="reveal"><b>2044</b><p>Anthropic Space pose le premier module d'habitat sur la Lune.</p></li>
    <li class="reveal"><b class="o">2051</b><p>Huit filiales, une seule charte. Toutes les décisions restent entre des mains humaines.</p></li>
  </ol>
</section>
""" + footer(0)

def page(i):
    f = F[i]; nx = F[(i + 1) % len(F)]
    if f.get("img"):
        heroimg = f'<img src="../assets/img/{f["img"]}" alt=""><div class="grid-fx{" darkline" if f.get("light") else ""}" data-cols="{6 if f.get("light") else 9}" data-n="3"></div>'
    else:
        heroimg = f'<canvas class="field" data-field="{f["field"]}" data-ox=".62" data-oy=".46" data-scale=".4"></canvas>'
    light = f.get("light")
    mark_cls = "orange" if light else ""
    nums = "".join(f'<div class="reveal"><span class="cap mute">{l}</span><b>{v}<sup>{u}</sup></b></div>' if u else f'<div class="reveal"><span class="cap mute">{l}</span><b>{v}</b></div>' for v, u, l in f["nums"])
    svc = "".join(f'<div class="reveal"><span class="cap">0{j+1}</span><h3>{t}</h3><p>{d}</p></div>' for j, (t, d) in enumerate(f["svc"]))
    cta = (f'<a class="pill" href="{BUILD_APP}" target="_blank">Ouvrir l\'outil Anthropic Build <span class="dot">↗</span></a>' if f["k"] == "build"
           else '<a class="pill" href="../index.html#filiales">Toutes les filiales <span class="dot">‹</span></a>')
    field_block = ""
    if f.get("img"):
        field_block = f"""
<section class="feature dark" data-dark style="min-height:80vh">
  <canvas class="field" data-field="{f['field']}" data-ox=".66" data-oy=".56" data-scale=".36"></canvas><div class="rail"></div>
  <div class="t"><span class="cap" style="color:#888">/ Système</span><span class="cap" style="color:#888">rendu procédural en direct</span></div><div></div>
  <div class="b"><h2>{f['h1'][0]}<em>{f['h1'][1]}</em></h2>{('<div class="btns"><a class="btn o" href="'+BUILD_APP+'" target="_blank">Ouvrir l&#39;outil ↗</a></div>') if f['k']=='build' else ''}</div>
</section>"""
    return head(f"Anthropic {f['name']} · 2051", 1, solid=bool(f.get("light"))) + topbar(1, dark=not light) + f"""
<section class="fhero{' light' if light else ''}"{'' if light else ' data-dark'}>
  {heroimg}
  <div class="mark" style="left:var(--pad);top:120px;height:clamp(56px,7.5vw,120px);color:{'var(--orange)' if light else '#fff'}">{logo(sub=f['name'].lower(), h="100%", cls=mark_cls)}</div>
  <div class="foot"><h1 class="display">{f['h1'][0]}<em>{f['h1'][1]}</em></h1><div style="display:flex;flex-direction:column;gap:16px;align-items:flex-end"><span class="cap">Filiale {f['n']}</span><p>{f['lead']}</p></div></div>
</section>
<section class="intro"><h2 class="display reveal" style="font-size:clamp(36px,4.2vw,70px)">{f['short']}</h2><div class="r reveal"><p>{f['lead']}</p>{cta}</div></section>
<div class="tag cap"><span>/ Ce que nous faisons</span><span class="mute">003</span></div>
<section class="svc">{svc}</section>
{field_block}
<section style="padding-top:110px"><div class="tag cap"><span>/ En chiffres</span><span class="mute">2051</span></div><div class="nums">{nums}</div></section>
<section class="quote"><span class="cap mute">/ Parole</span><div><blockquote class="reveal">« {f['quote'][0]} »</blockquote><cite>{f['quote'][1]}</cite></div></section>
<a class="next" href="{nx['k']}.html"><span><span class="cap mute" style="display:block;letter-spacing:.06em;margin-bottom:8px">Filiale suivante · {nx['n']}</span>Anthropic {nx['name']}</span>{star()}</a>
""" + footer(1)

open(os.path.join(ROOT, "index.html"), "w").write(index())
for i, f in enumerate(F):
    open(os.path.join(ROOT, "filiales", f["k"] + ".html"), "w").write(page(i))
print("ok", len(F), "filiales")
