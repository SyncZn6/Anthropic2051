#!/usr/bin/env python3
"""Génère le site fictif « Anthropic 2051 » (exercice scolaire, non affilié à Anthropic).
Lancer : python3 build.py   → écrit ../index.html et ../filiales/*.html
"""
import os, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BUILD_APP = "https://claude.ai/artifact/15TCnoQZzWzJJTeigfrxev"
# vidéo de la section Histoire (accueil) : pour changer de vidéo, remplacer ce fichier (même nom), aucun code à toucher
HISTOIRE_VIDEO = "assets/video/histoire.mp4"   # repli (fond #0B0B0B incrusté)
HISTOIRE_WEBM = "assets/video/histoire.webm"   # source principale : VP9 avec transparence
HISTOIRE_POSTER = "assets/video/histoire-poster.jpg"
STANZA_VIDEO = "assets/video/stanza.mp4"
STANZA_POSTER = "assets/video/stanza-poster.jpg"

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
        # une tour vue en isométrique : une dalle par étage, empilées, avec les trois arêtes visibles
        w, h, n, gap, base = 46, 23, 6, 13, 96
        top = base - (n - 1) * gap
        P.append(f'<polygon points="{80-w},{top} 80,{top-h} {80+w},{top} 80,{top+h}"/>')
        for i in range(n):
            cy = top + i * gap
            P.append(f'<polyline points="{80-w},{cy} 80,{cy+h} {80+w},{cy}"/>')
        for x, y in [(80 - w, top), (80, top + h), (80 + w, top)]:
            P.append(f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y + (n - 1) * gap}"/>')
    elif k == "energy":
        # des arcs concentriques qui rayonnent depuis une ligne d'horizon : la source et ce qu'elle alimente
        for i in range(6):
            r = 10 + i * 12
            P.append(f'<path d="M{80-r} 96 A{r} {r} 0 0 1 {80+r} 96"/>')
        P.append('<line x1="6" y1="96" x2="154" y2="96"/><line x1="80" y1="96" x2="80" y2="26" stroke-dasharray="2 3"/>')
    elif k == "sports":
        for i in range(6): P.append(f'<rect x="{10+i*7}" y="{18+i*7}" width="{140-i*14}" height="{84-i*14}" rx="{42-i*7}"/>')
        P.append('<line x1="80" y1="18" x2="80" y2="60"/>')
    elif k == "engineering":
        # une puce : des carrés emboîtés, des broches sur le pourtour
        for i in range(5):
            z = 80 - i * 16
            P.append(f'<rect x="{80 - z/2}" y="{60 - z/2}" width="{z}" height="{z}" rx="0"/>')
        for i in range(6):
            t = 52 + i * 11.2
            P.append(f'<line x1="{t:.1f}" y1="20" x2="{t:.1f}" y2="9"/><line x1="{t:.1f}" y1="100" x2="{t:.1f}" y2="111"/>')
            u = 32 + i * 11.2
            P.append(f'<line x1="40" y1="{u:.1f}" x2="29" y2="{u:.1f}"/><line x1="120" y1="{u:.1f}" x2="131" y2="{u:.1f}"/>')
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
 dict(k="build", model="Claude Oracle 6.2", name="Build", field="build", img="villa.jpg",
  short="Stanza, le logiciel d'architecture et de construction qui conçoit tout : du terrain au quartier, du pont au barrage.",
  h1=("Un terrain.", "Tout ce qui s'y construit."),
  lead="Stanza est le logiciel de construction et d'architecture d'Anthropic Build. Il fait tout et conçoit tout : villas, immeubles, tours, quartiers entiers et ouvrages d'art, de l'esquisse aux plans cotés et chiffrés.",
  svc=[("Stanza", "Saisissez les dimensions d'un terrain : tout est généré, coté et chiffré, en quelques secondes."),
       ("Du bâtiment à la ville", "Villa, immeuble, tour jusqu'à 120 niveaux, quartier entier, avec toitures, végétation et réseaux."),
       ("Ouvrages d'art", "Ponts, viaducs, barrages et tunnels, jusqu'à 2,4 km d'ouvrage, conçus par le même logiciel.")],
  nums=[("1,2", "M", "logements conçus"), ("38", "", "pays équipés"), ("−64", "%", "carbone par m²"), ("90", "s", "terrain → esquisse")],
  quote=("Nous ne dessinons plus un bâtiment. Nous dessinons les règles qui en font naître mille, et nous choisissons ensemble.", "Direction de la conception, Anthropic Build")),
 dict(k="energy", model="Claude Oracle 6.2", name="Energy", field="energy", cx=4.6, opos=' style="object-position:63% 50%"',
  short="Des réseaux électriques qui s'équilibrent seuls, du toit solaire à la centrale de fusion.",
  h1=("L'énergie,", "pilotée au watt près."),
  lead="Anthropic Energy prévoit, stocke et distribue l'électricité de 400 millions de foyers en temps réel, sans gaspillage.",
  svc=[("Réseaux autonomes", "Chaque quartier équilibre sa production et sa consommation à la seconde."),
       ("Fusion compacte", "Pilotage des plasmas des réacteurs de nouvelle génération."),
       ("Stockage saisonnier", "L'été finance l'hiver : batteries, hydrogène et chaleur sous terre.")],
  nums=[("400", "M", "foyers raccordés"), ("100", "%", "renouvelable"), ("−31", "%", "pertes réseau"), ("12", "", "réacteurs suivis")],
  quote=("La meilleure centrale est celle qu'on n'a pas besoin de construire.", "Anthropic Energy")),
 dict(k="sports", model="Claude Lagos 4.1", name="Sports", field="sports",
  short="Claude Lagos suit chaque geste et chaque match, pour que le corps tienne aussi longtemps que l'envie.",
  h1=("Chaque effort", "mieux compris."),
  lead="Anthropic Sports accompagne les athlètes, des clubs amateurs aux Jeux, avec une préparation qui s'adapte chaque jour.",
  svc=[("Coach personnel", "Un plan d'entraînement qui se réécrit après chaque séance, selon la fatigue et le sommeil."),
       ("Biomécanique", "Analyse du geste image par image pour prévenir les blessures."),
       ("Stades vivants", "Gestion des flux, de l'énergie et du confort des enceintes sportives.")],
  nums=[("27", "M", "athlètes suivis"), ("−42", "%", "blessures"), ("2048", "", "Jeux partenaires"), ("24/7", "", "accompagnement")],
  quote=("Le record ne vaut rien si le corps ne suit plus le lendemain.", "Anthropic Sports")),
 dict(k="engineering", name="Engineering", field="chip", model="Claude Oracle 6.2",
  short="Les laboratoires du groupe : les modèles Claude, les puces qui les font tourner, et la recherche qui les rend sûrs.",
  h1=("L'intelligence du groupe,", "conçue et comprise ici."),
  lead="Anthropic Engineering conçoit les modèles Claude Lagos et Claude Oracle, les puces et les centres de calcul du groupe, et vérifie qu'on comprend ce qu'ils font.",
  svc=[("Modèles Claude", "Claude Lagos pour les machines du quotidien, Claude Oracle pour les problèmes à l'échelle d'une planète."),
       ("Puces et calcul", "Des puces photoniques et des centres de calcul alimentés à 100 % par Anthropic Energy."),
       ("Sécurité et interprétabilité", "Chaque modèle est lu de l'intérieur, neurone par neurone, avant de sortir du laboratoire.")],
  nums=[], quote=("", "")),
 dict(k="space", model="Claude Oracle 6.2", name="Space", field="space",
  short="Des fusées, des satellites, des avions orbitaux et des bases lunaires : un seul opérateur, de la Terre à Mars.",
  h1=("Regarder plus haut,", "pour mieux voir ici."),
  lead="Anthropic Space construit ses lanceurs, opère la constellation Lattice et relie la Terre à la Lune et à Mars. Réservez un lancement, ou regardez l'orbite en direct.",
  svc=[("Lanceurs ARC", "Quatre fusées réutilisables, du micro-lanceur au super-lourd martien."),
       ("Constellation Lattice", "Télécoms, observation, navigation : 4 212 satellites, une seule flotte."),
       ("Stratos et Shackleton", "Avions orbitaux Paris–Tokyo en 2 h, et premiers modules lunaires.")],
  nums=[("2 400", "", "satellites"), ("1", "h", "rafraîchissement"), ("6", "", "modules lunaires"), ("0", "", "débris ajoutés")],
  quote=("Chaque image prise là-haut doit servir quelqu'un en bas.", "Anthropic Space")),
 dict(k="bank", model="Claude Lagos 4.1", name="Bank", field="bank",
  short="Une banque qui explique chacune de ses décisions, en clair, à chacun de ses clients.",
  h1=("Votre argent,", "expliqué simplement."),
  lead="Anthropic Bank conseille, prête et gère l'épargne avec une règle : aucune décision sans explication lisible.",
  svc=[("Conseil transparent", "Chaque recommandation est justifiée, comparée et réversible."),
       ("Crédit équitable", "Des décisions auditées en continu contre les biais."),
       ("Épargne utile", "Placez dans les projets des autres filiales du groupe, au choix.")],
  nums=[("62", "M", "clients"), ("0", "€", "frais cachés"), ("100", "%", "décisions expliquées"), ("31", "", "pays")],
  quote=("La confiance se mérite une explication à la fois.", "Anthropic Bank")),
 dict(k="mobility", model="Claude Lagos 4.1", name="Mobility", field="mobility",
  short="Un seul compte pour tout réserver : avion, train, bus, taxi, métro, vélo, bateau, de la porte au bout du monde.",
  h1=("Moins de trafic,", "plus de ville."),
  lead="Anthropic Mobility réunit neuf compagnies, une par mode, derrière un seul billet. Comparez les trajets, réservez, et voyagez sans changer d'application.",
  svc=[("Neuf compagnies", "Avion, tube, train, bus, taxi, aérotaxi, métro, vélo et bateau."),
       ("Trajet porte à porte", "Le plus rapide, le moins cher ou le plus sobre, comparés en direct."),
       ("Ville à la demande", "Un taxi en quatre minutes, un métro sans attente, une rue rendue aux piétons.")],
  nums=[("140", "", "villes"), ("−58", "%", "voitures en ville"), ("4", "min", "attente max."), ("0", "", "accident mortel en 2050")],
  quote=("La meilleure route est celle qu'on rend aux habitants.", "Anthropic Mobility")),
 dict(k="health", model="Claude Oracle 6.2", name="Health", field="health",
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

def head(title, depth, solid=False, css=(), intro=False):
    intro_head = '<script>try{var n=performance.getEntriesByType("navigation")[0],q=/[?&]intro/.test(location.search),h=sessionStorage;if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&(q||(!h.getItem("tz-pt")&&!(n&&n.type==="back_forward")&&(!h.getItem("tz-intro")||(n&&n.type==="reload"))))){document.documentElement.classList.add("intro-pre","intro-on");h.setItem("tz-intro","1")}}catch(e){}</script>\n'
    p = "../" * depth
    return f"""<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="Concept fictif d'exercice scolaire : le groupe Anthropic imaginé en 2051. Non affilié à Anthropic.">
{intro_head if intro else ""}<script>try{{var n=performance.getEntriesByType("navigation")[0];if(sessionStorage.getItem("tz-pt")||(n&&n.type==="back_forward"))document.documentElement.classList.add("pt-cover")}}catch(e){{}}</script>
<link rel="icon" type="image/svg+xml" href="{p}assets/favicon.svg?v=2"><link rel="icon" type="image/png" sizes="32x32" href="{p}assets/favicon-32.png?v=2"><link rel="shortcut icon" href="{p}assets/favicon.ico?v=2"><link rel="apple-touch-icon" href="{p}assets/apple-touch-icon.png?v=2"><meta name="theme-color" content="#F1EFEC"><link rel="stylesheet" href="{p}assets/css/site.css"><link rel="stylesheet" href="{p}assets/css/chat.css">{"".join(f'<link rel="stylesheet" href="{p}assets/css/{c}.css">' for c in (tuple(css) + (("calm",) if "space" in css else ())))}</head><body{' data-solid="1"' if solid else ''}>"""

def topbar(depth, dark=True, nav_pages=None, cur=None, me=False):
    p = "../" * depth
    nav = [("Filiales", "filiales"), ("Modèles", "modeles"), ("Valeurs", "valeurs"), ("Histoire", "histoire")]
    links = "".join(f'<a href="{p}index.html#{h}" data-spy="{h}"><span class="n">0{i+1}</span><span class="t"><b>{t}</b><b aria-hidden="true">{t}</b></span></a>' for i, (t, h) in enumerate(nav))
    if nav_pages:  # pages d'une même filiale (Sports) : liens vers ses pages, pas vers les sections de l'accueil
        links = "".join(f'<a href="{h}"{" class=\"here\"" if k == cur else ""}><span class="n">0{i+1}</span><span class="t"><b>{t}</b><b aria-hidden="true">{t}</b></span></a>' for i, (t, h, k) in enumerate(nav_pages))
    return f"""
<header class="top {'on-dark' if dark else ''}">
  <nav class="hnav" aria-label="Navigation principale">{links}</nav>
  <a class="hbrand" href="{p}index.html" aria-label="Anthropic, accueil">{star("mk")}</a>
  <div class="hinfo"><span class="clock"></span><span class="hmodel">{star("hs")}<span>Claude Oracle 6.2</span></span>{hprof(p, me)}</div>
</header>
{hpm(p)}"""

# v0.19 : profil dans l'en-tête (texte seul), à droite de « Claude Oracle 6.2 » ; menu en verre flouté au survol (hors du header pour que le flou voie la page).
# v0.20 : langues.js (traductions) et compte.js (formule Anthropic Pass, profils, langue) sont chargés sur toutes les pages, avant site.js.
PROFIL_SECTIONS = [("Mes informations", "informations"), ("Mon abonnement", "abonnement"), ("Mes espaces personnels", "espaces"), ("Mes préférences", "preferences")]

def hprof(p, me=False):
    return (f'<a class="hprof{" here" if me else ""}" href="{p}profil.html" aria-haspopup="menu" aria-expanded="false">'
            f'<span class="hpl">Profil</span></a>')

def hpm(p):
    items = "".join(f'<a href="{p}profil.html#{h}" role="menuitem"><i>0{i+1}</i><span>{t}</span><em aria-hidden="true">→</em></a>' for i, (t, h) in enumerate(PROFIL_SECTIONS))
    return (f'<div class="hpm" role="menu" aria-label="Profil">'
            f'<div class="hpm-h"><div><b>User 198301</b><span class="cap" data-hpm-plan>Anthropic Pass · Intégral</span></div></div>'
            f'{items}<div class="hpm-f cap"><span><i></i>Connecté</span><span>AG-2051-198301</span></div></div>')

def profil_page():
    """Page Profil du groupe (racine du site) : 4 sections ; « Mes espaces personnels » renvoie vers les espaces existants (Sports, réservations des filiales)."""
    frag = open(os.path.join(ROOT, "_generateur", "profil", "profil.html"), encoding="utf-8").read()
    import json as _json
    lg = "<script>window.PF_LOGOS=" + _json.dumps({f["k"]: logo(sub=f["name"].lower()) for f in F}, ensure_ascii=False) + ";</script>\n"
    return head("Mon profil · Anthropic · 2051", 0, solid=True, css=("sports", "profil")) + topbar(0, me=True) + "\n" + lg + frag + footer(0).replace('assets/js/compte.js"></script>', 'assets/js/compte.js"></script><script src="assets/js/profil.js"></script>', 1)  # profil.js avant site.js : les grilles des cartes sont créées avant que site.js les anime

def footer(depth, js=(), intro=False):
    p = "../" * depth
    return f"""
<footer data-dark>
  <div class="cols">
    <div><h5>Lettre du groupe</h5><p style="max-width:320px;color:#aaa">Une fois par mois, ce que nos huit filiales ont appris.</p>
      <form class="news" onsubmit="return false"><input placeholder="votre adresse" aria-label="adresse"><button class="cap" style="background:none;border:0;color:#fff;cursor:pointer">S'inscrire →</button></form></div>
    <div><h5>Filiales</h5><ul>{"".join(f'<li><a href="{p}filiales/{f["k"]}.html">{f["name"]}</a></li>' for f in F[:4])}</ul></div>
    <div><h5>&nbsp;</h5><ul>{"".join(f'<li><a href="{p}filiales/{f["k"]}.html">{f["name"]}</a></li>' for f in F[4:])}</ul></div>
    <div><h5>Groupe</h5><ul><li><a href="{p}index.html#groupe">Mission</a></li><li><a href="{p}index.html#valeurs">Valeurs</a></li><li><a href="{p}index.html#histoire">Histoire</a></li><li><a href="{p}index.html#modeles">Claude Lagos & Oracle</a></li><li><a href="{p}stanza/index.html">Stanza</a></li></ul></div>
  </div>
  <a class="big" href="{p}index.html">{logo()}</a>
  <div class="legal"><span>© 2051 Anthropic Group · Paris · San Francisco · Lagos · Séoul · <span class="pw">site généré et maintenu avec Claude Oracle 6.2</span></span><span class="fict">Concept fictif réalisé pour un exercice scolaire · non affilié à Anthropic</span></div>
</footer>
{'<script src="'+p+'assets/js/intro.js"></script>' if intro else ""}<script src="{p}assets/js/langues.js"></script><script src="{p}assets/js/compte.js"></script><script src="{p}assets/js/lenis.min.js"></script><script src="{p}assets/js/smoothscroll.js"></script><script src="{p}assets/js/site.js"></script><script src="{p}assets/js/chat.js"></script>{"".join(f'<script src="{p}assets/js/{j}.js"></script>' for j in js)}</body></html>"""

SPORTS_NAV = [("Sports", "sports.html", "sports"), ("Espace personnel", "sports-espace.html", "espace")]

def sports_frag(name):
    return open(os.path.join(ROOT, "_generateur", "sports", name + ".html"), encoding="utf-8").read().replace("@@STAR@@", star("ls"))

SPACE_NAV = [("Space", "space.html", "space"), ("Constellation", "space-orbite.html", "orbite"), ("Mission", "space-mission.html", "mission")]

def space_frag(name):
    return open(os.path.join(ROOT, "_generateur", "space", name + ".html"), encoding="utf-8").read().replace("@@STAR@@", star("ls"))

MOB_NAV = [("Mobility", "mobility.html", "mobility"), ("Trajet", "mobility-trajet.html", "trajet"), ("En ville", "mobility-ville.html", "ville")]

def mob_frag(name):
    return open(os.path.join(ROOT, "_generateur", "mobility", name + ".html"), encoding="utf-8").read().replace("@@STAR@@", star("ls"))

def mob_page(name, title, cur):
    """Pages développées de la filiale Mobility : planificateur de trajet porte à porte et mobilité en ville."""
    return head(title, 1, solid=True, css=("space", "mobility")) + topbar(1) + "\n" + subnav(cur, True, MOB_NAV, "Anthropic Mobility") + mob_frag(name) + footer(1, js=("icons", "mobility"))

def space_page(name, title, cur):
    """Pages développées de la filiale Space : constellation (carte des satellites) et mission (configurateur de lancement)."""
    return head(title, 1, solid=True, css=("space",)) + topbar(1) + "\n" + subnav(cur, True, SPACE_NAV, "Anthropic Space") + space_frag(name) + footer(1, js=("icons", "space"))

def subnav(cur, first=False, nav=None, label="Anthropic Sports"):
    """Sous-navigation propre à la filiale Sports (le header principal reste celui de l'accueil)."""
    nav = nav or SPORTS_NAV
    a = "".join(f'<a href="{h}"{" class=\"here\"" if k == cur else ""}><i>0{i+1}</i>{t}</a>' for i, (t, h, k) in enumerate(nav))
    return f'<nav class="subnav{" first" if first else ""}" aria-label="Navigation {label}"><span class="cap">/ {label}</span><div>{a}</div></nav>\n'

def sports_page(name, title, cur, solid=True):
    """Pages développées de la filiale Sports (football, match, espace personnel) : contenu repris de l'ancienne version, habillage V3."""
    return head(title, 1, solid=solid, css=("sports",)) + topbar(1) + "\n" + subnav(cur, True) + sports_frag(name) + footer(1, js=("sports",))

def imgof(f):
    for ext in ("jpg", "jpeg", "png", "webp"):
        if os.path.exists(os.path.join(ROOT, "assets", "img", f"{f['k']}.{ext}")): return f"{f['k']}.{ext}"
    return f.get("img") or "villa.jpg"

def index():
    subs = "".join(f"""
    <a class="sub reveal" href="filiales/{f['k']}.html"><span class="n">{f['n']}</span><div class="ico">{ico(f['k'])}</div>
      <h3 class="sublogo">{logo(sub=f['name'].lower())}</h3><p>{f['short']}</p><span class="go cap">Découvrir →</span><div class="ph" aria-hidden="true"><img src="assets/img/{imgof(f)}" alt="" loading="lazy"{f.get("opos","")}></div></a>""" for f in F)
    # valeurs d'Anthropic (anthropic.com/company), adaptées au groupe en 2051
    vals = [("Agir pour le bien commun.", "Décider pour le bien de l'humanité sur le long terme, même quand il faut oser. Huit filiales, une seule boussole."),
            ("Tenir la lumière et l'ombre.", "Regarder en face les risques comme les bienfaits de l'IA, et préparer les deux, dans chaque ville, chaque réseau, chaque soin."),
            ("Bien traiter ceux que nous servons.", "Clients, habitants, patients, athlètes, élus : toute personne touchée par notre travail mérite attention et générosité."),
            ("Mener la course vers la sécurité.", "Pousser tout le secteur à rivaliser sur la sûreté. Oracle n'est sorti qu'une fois compris de l'intérieur."),
            ("Faire la chose simple qui marche.", "Choisir la solution la plus simple qui fonctionne. L'impact compte plus que la prouesse."),
            ("Utile, honnête, inoffensive.", "Parler franchement et avec bienveillance, dire ce que l'on sait et ce que l'on ignore, ne jamais nuire."),
            ("La mission d'abord.", "La mission guide chaque décision, et chacun des 214 000 collaborateurs en est responsable.")]
    vl = "".join(f'<li tabindex="0"><span class="vn cap">0{i+1}</span><div><h4>{t}</h4><p>{d}</p></div></li>' for i, (t, d) in enumerate(vals))
    return head("Anthropic · 2051", 0, intro=True) + topbar(0) + f"""
<section class="hero" data-dark>
  <img src="assets/img/group.jpg" alt="Arche de pierre sur des collines au coucher du soleil">
  <div class="grid-fx" data-cols="8" data-n="3" data-fixed="20,29,37"></div>
  <div class="mark" style="left:13.8%;top:21%;height:clamp(60px,9vw,140px)">{logo(h="100%")}</div>
  <div class="foot"><div class="fl"><span class="cap pw-hero">Propulsé par Claude Oracle 6.2</span><h1 class="display">L'intelligence qui construit le monde réel.</h1></div>
    <div class="fr"><p>En 2051, le groupe Anthropic réunit huit filiales autour d'une même recherche : une IA sûre, utile et honnête.</p><span class="scroll-hint cap"><i></i>Défiler</span></div></div>
</section>

<section id="groupe">
  <div class="intro">
    <h2 class="display reveal">Une intelligence.<br>Huit façons de servir le monde.</h2>
    <div class="r reveal"><p>Nous ne vendons pas de l'intelligence artificielle. Nous construisons, soignons, transportons et éclairons, avec elle, et sous le contrôle de celles et ceux qu'elle sert.</p></div>
  </div>
  <div class="tag cap" id="filiales"><span>/ Filiales</span><span class="mute">008</span></div>
  <div class="subs">{subs}</div>
</section>

<section id="modeles" class="models dark" data-dark>
  <div class="mhead"><span class="cap" style="color:#888">/ Modèles · Anthropic Engineering</span><span class="cap" style="color:#888">passez la souris dans les points</span></div>
  <div class="oracle">
    <canvas class="field" data-field="oracle" data-ox=".72" data-oy=".5" data-scale=".42"></canvas>
    <div class="otxt">
      <span class="cap tagline">{star("tg")}Disponible pour les huit filiales · version 6.2</span>
      <h2>Claude Oracle<em>Le jour où l'IA a compris le monde entier.</em></h2>
      <p>En 2047, Claude Oracle devient le premier modèle capable de raisonner sur des systèmes entiers à la fois : un réseau électrique continental, une ville de dix millions d'habitants, un génome, une économie. Il simule, compare, explique, puis laisse des humains décider. Aucune invention depuis Internet n'a autant changé la façon dont le monde se construit.</p>
      <div class="specs"><span><b>1 s</b>pour simuler une ville entière</span><span><b>×1 000</b>par rapport aux modèles de 2040</span><span><b>100 %</b>des raisonnements lisibles</span></div>
    </div>
  </div>
  <div class="lagos">
    <div><span class="cap" style="color:#888">Le modèle du quotidien</span><h3>Claude Lagos <span class="v">4.1</span></h3></div>
    <p>Rapide, sobre et embarqué : Lagos tourne dans chaque navette, chaque robot de chantier, chaque montre d'athlète, sans connexion et avec moins d'un watt. Il porte le nom de la ville où Anthropic Build a livré son premier quartier.</p>
    <div class="specs"><span><b>&lt; 1 W</b>par appareil</span><span><b>2,4 Md</b>d'appareils équipés</span></div>
  </div>
</section>

<section class="values" id="valeurs">
  <div class="vpin">
    <div class="l"><span class="cap mute">/ Valeurs</span><div class="vbig"><b class="vcount">01</b><span class="mute">/07</span></div><p class="vdesc" aria-live="polite"></p></div>
    <div><ul class="vlist">{vl}</ul></div>
  </div>
</section>

<section style="padding-top:120px">
  <div class="tag cap"><span>/ Le groupe en 2051</span><span class="mute">chiffres au 1er janvier</span></div>
  <div class="nums"><div class="reveal"><span class="cap mute">Filiales</span><b>8</b>sur cinq continents</div>
    <div class="reveal"><span class="cap mute">Collaborateurs</span><b>214 000<sup>*</sup></b>humains, avant tout</div>
    <div class="reveal"><span class="cap mute">Énergie</span><b>100<sup>%</sup></b>renouvelable depuis 2039</div>
    <div class="reveal"><span class="cap mute">Décisions</span><b>0</b>sans contrôle humain</div></div>
</section>

<section class="time dark" id="histoire" data-dark>
  <div class="tl"><h2 class="display">Trente ans<br><span class="serif" style="font-weight:300">d'une même idée.</span></h2></div>
  <ol>
    <li class="reveal"><b>2021</b><p>Fondation. Une équipe de recherche consacrée à la sécurité de l'intelligence artificielle.</p></li>
    <li class="reveal"><b>2033</b><p>Création d'Anthropic Energy et d'Anthropic Health, premières filiales au contact du monde physique.</p></li>
    <li class="reveal"><b>2038</b><p>Anthropic Build livre son premier quartier conçu de façon procédurale, à Lagos.</p></li>
    <li class="reveal"><b>2041</b><p>Claude Lagos, premier modèle assez sobre pour tourner dans chaque machine du groupe, sans connexion.</p></li>
    <li class="reveal"><b>2044</b><p>Anthropic Space pose le premier module d'habitat sur la Lune.</p></li>
    <li class="reveal"><b>2047</b><p>Claude Oracle. Le premier modèle qui raisonne sur des systèmes entiers, du réseau électrique d'un continent à une ville de dix millions d'habitants. La plus grande révolution technologique depuis Internet, et la première dont chaque raisonnement peut être lu.</p></li>
    <li class="reveal big"><b class="o">2051</b><p><strong>Claude Oracle 6.2.</strong> Huit filiales, une seule charte. Toutes les décisions restent entre des mains humaines.</p></li>
    <li class="reveal fc"><b>2061</b><p><span class="fc-t">Prévision</span>Claude Oracle 8, plus de cent millions de foyers alimentés, soignés et logés par le groupe. Une première base habitée sur Mars, gérée avec les équipes d'Anthropic Space. La charte reste la même, et chaque décision importante passe encore par un humain.</p></li>
  </ol>
  <figure class="tvid"><video poster="{HISTOIRE_POSTER}" data-ap muted loop playsinline preload="none" aria-hidden="true"><source src="{HISTOIRE_WEBM}" type="video/webm"><source src="{HISTOIRE_VIDEO}" type="video/mp4"></video></figure>
</section>
""" + footer(0, intro=True)

ES_IN = """<div class="es-in"><div class="es-in-h cap"><span>/ Mon espace</span><span class="mute"><i></i>Saison 2051–2052</span></div>
  <ul><li><a href="sports-espace.html#adherer"><i class="cap mute">01</i><b>Adhérer à un club</b><em class="cap">→</em><span>Choisissez votre sport et votre région sur la carte de France.</span></a></li>
  <li><a href="sports-espace.html#adherer"><i class="cap mute">02</i><b>Acheter une licence</b><em class="cap">→</em><span>Loisir, compétition ou jeune, suivi Claude Lagos compris.</span></a></li>
  <li><a href="sports-espace.html#licences"><i class="cap mute">03</i><b>Mes licences</b><em class="cap">→</em><span>Vos cartes de licence, toujours sur vous.</span></a></li></ul>
  <a class="es-btn" href="sports-espace.html">Accéder à mon espace →</a></div>"""

import fil

STANZA_SEC = f'''<section class="stzv" data-dark>
  <video id="stzv" poster="../{STANZA_POSTER}" data-ap muted loop playsinline preload="none" aria-label="Présentation de Stanza"><source src="../{STANZA_VIDEO}" type="video/mp4"></video>
  <div class="stzv-t"><span class="cap">/ Stanza · présentation</span><button class="stzv-fs cap" type="button" aria-label="Plein écran">Plein écran ↗</button></div>
</section>'''

def page(i):
    f = F[i]
    # image de la filiale : assets/img/<clé>.jpg|jpeg|png|webp si elle existe, sinon la villa de Build en attendant
    img = f.get("img")
    for ext in ("jpg", "jpeg", "png", "webp"):
        if os.path.exists(os.path.join(ROOT, "assets", "img", f"{f['k']}.{ext}")): img = f"{f['k']}.{ext}"; break
    img = img or "villa.jpg"
    light = f.get("light")
    grid = f'<div class="grid-fx{" darkline" if light else ""}" data-cols="8" data-n="3" data-fixed="20,29,37"></div>'
    cta = (f'<a class="pill" href="../stanza/index.html">Ouvrir Stanza <span class="dot">↗</span></a>' if f["k"] == "build"
           else '<a class="pill" href="../index.html#filiales">Toutes les filiales <span class="dot">‹</span></a>')
    btn = (f'<div class="btns"><a class="btn o" href="../stanza/index.html">Ouvrir Stanza ↗</a></div>' if f["k"] == "build" else "")
    svc = "".join(f'<li><b>{t}</b><span>{d}</span></li>' for t, d in f["svc"])
    is_sp = f["k"] == "sports"
    is_spc = f["k"] == "space"
    is_mob = f["k"] == "mobility"
    is_fil = f["k"] in fil.B
    return head(f"Anthropic {f['name']} · 2051", 1, solid=bool(light), css=("sports",) if is_sp else (("space",) if is_spc else (("space", "mobility") if is_mob else (("space", "mobility", "fil") if is_fil else ())))) + topbar(1, dark=not light) + f"""
<section class="fhero{' light' if light else ''}"{'' if light else ' data-dark'}>
  <img src="../assets/img/{img}" alt="">
  {grid}
  <div class="mark" data-cx="{f.get('cx', 2.5)}" style="left:13.8%;top:21%;height:clamp(60px,8vw,130px);color:{'var(--orange)' if light else '#fff'}">{logo(sub=f['name'].lower(), h="100%")}</div>
  <div class="foot"><div class="fl"><h1 class="display">{f['h1'][0]}<em>{f['h1'][1]}</em></h1></div><div class="fr"><span class="cap">Filiale {f['n']} · <span class="pw">propulsé par {f['model']}</span></span><span class="scroll-hint cap"><i></i>Défiler</span></div></div>
</section>
{subnav('sports') + sports_frag('sports') if is_sp else (subnav('space', nav=SPACE_NAV, label='Anthropic Space') + space_frag('hub') if is_spc else (subnav('mobility', nav=MOB_NAV, label='Anthropic Mobility') + mob_frag('hub') if is_mob else (subnav('hub', nav=fil.B[f['k']]['nav'], label='Anthropic ' + f['name']) + fil.hub(f['k'], star('ls')) if is_fil else '')))}
{STANZA_SEC if f["k"]=="build" else ""}
<section class="intro">
  <div><span class="cap mute" style="display:block;margin-bottom:28px">/ Anthropic {f['name']}</span><h2 class="display reveal" style="font-size:clamp(30px,3.4vw,54px)">{f['short']}</h2></div>
  <div class="r reveal"><p>{f['lead']}</p>{ES_IN if is_sp else f'<ul class="mini">{svc}</ul>' + cta}</div>
</section>
<section class="feature dark" data-dark>
  <canvas class="field" data-field="{f['field']}" data-ox=".64" data-oy=".52" data-scale=".38"></canvas>
  <div class="t"><span class="cap" style="color:#888">/ {('Stanza · ' if f['k']=='build' else '')+'Système'} · {f['model']}</span><span class="cap" style="color:#888">passez la souris dans les points</span></div><div></div>
  <div class="b"><h2>{f['h1'][0]}<em>{f['h1'][1]}</em></h2>{btn}</div>
</section>
""" + footer(1, js=("sports",) if is_sp else (("icons", "space") if is_spc else (("icons", "mobility") if is_mob else (("icons", "kit", f["k"]) if is_fil else ()))))

open(os.path.join(ROOT, "index.html"), "w").write(index())
for i, f in enumerate(F):
    open(os.path.join(ROOT, "filiales", f["k"] + ".html"), "w").write(page(i))
for name, title, cur in (("football", "Football · Anthropic Sports · 2051", "sports"),
                         ("match", "Paris Saint-Germain – Real Madrid · Anthropic Sports · 2051", "sports"),
                         ("espace", "Espace personnel · Anthropic Sports · 2051", "espace")):
    fn = {"football": "football", "match": "football-psg-real-madrid", "espace": "sports-espace"}[name]
    open(os.path.join(ROOT, "filiales", fn + ".html"), "w").write(sports_page(name, title, cur))
for name, title, cur, fn in (("orbite", "Constellation · Anthropic Space · 2051", "orbite", "space-orbite"),
                             ("mission", "Concevoir une mission · Anthropic Space · 2051", "mission", "space-mission")):
    open(os.path.join(ROOT, "filiales", fn + ".html"), "w").write(space_page(name, title, cur))
for name, title, cur, fn in (("trajet", "Trajet · Anthropic Mobility · 2051", "trajet", "mobility-trajet"),
                             ("ville", "En ville · Anthropic Mobility · 2051", "ville", "mobility-ville")):
    open(os.path.join(ROOT, "filiales", fn + ".html"), "w").write(mob_page(name, title, cur))
for fn, html_ in fil.pages(globals()).items():
    open(os.path.join(ROOT, "filiales", fn + ".html"), "w").write(html_)
open(os.path.join(ROOT, "profil.html"), "w").write(profil_page())
print("ok", len(F), "filiales + 3 pages Sports + profil")
