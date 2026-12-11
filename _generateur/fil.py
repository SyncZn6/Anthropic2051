# -*- coding: utf-8 -*-
"""Health, Bank, Energy, Engineering : hubs et pages d'outils (même structure que Space et Mobility).
Importé par build.py : fil.pages(ns) où ns = globals() de build.py (head, topbar, subnav, footer, star…)."""
import os

def _sel(f, opts, cls=""):
    return f'<select data-f="{f}">' + "".join(f'<option value="{v}">{t}</option>' for v, t in opts) + '</select>'
def _seg(attr, opts, on=0):
    return '<div class="mp-cl cap">' + "".join(f'<button type="button" class="{"on" if i == on else ""}" data-{attr}="{v}">{t}</button>' for i, (v, t) in enumerate(opts)) + '</div>'
def _rng(f, label, mn, mx, st, val, cls=""):
    return f'<label class="mp-f {cls}"><span class="cap mute">{label}</span><input type="range" data-f="{f}" min="{mn}" max="{mx}" step="{st}" value="{val}"><output></output></label>'
def _fld(label, inner, cls=""):
    return f'<label class="mp-f {cls}"><span class="cap mute">{label}</span>{inner}</label>'
def _blk(label, inner, cls=""):
    return f'<div class="mp-f {cls}"><span class="cap mute">{label}</span>{inner}</div>'

B = {
 "health": dict(name="Health", nav=[("Health", "health.html", "hub"), ("Rendez-vous", "health-rdv.html", "rdv"), ("Suivi", "health-suivi.html", "suivi")],
   co=("Sept maisons", "Une branche par besoin.", "Un seul dossier pour tous.", "Anthropic Health ne remplace aucun soignant : elle les équipe tous. Choisissez une maison pour lire sa fiche, puis prenez rendez-vous depuis le même dossier médical.", "Prendre rendez-vous", "health-rdv.html"),
   bd=("Blocs et consultations en direct", "Chaque minute,", "quelqu'un est soigné.", "Un extrait du tableau mondial : huit actes parmi les 190 000 de l'heure. Le statut de chacun est suivi par Claude Oracle 6.2, la décision reste au soignant.", ["Heure", "Acte", "Établissement", "Salle", "Statut"]),
   acc=("Un dossier pour tout", "Se soigner,", "sans se perdre.", "Un symptôme à Lagos, un spécialiste à Séoul, une ordonnance à Paris : un seul dossier, lisible par vous et par chaque soignant que vous autorisez.",
        [("health-rdv.html", "cal", "Prendre rendez-vous", "Médecin, spécialiste, visio ou à domicile : les prochains créneaux, partout, sans attente au téléphone.", "4", " min d'attente moyenne", "Ouvrir l'agenda →"),
         ("health-suivi.html", "heart", "Mon jumeau de santé", "Un modèle de vous, mis à jour chaque nuit : cœur, sommeil, âge biologique, et ce qui compte vraiment.", "+9", " ans de vie en bonne santé", "Voir mon suivi →"),
         ("#reservations", "doc", "Mes rendez-vous", "Tous vos rendez-vous et partages de suivi au même endroit. Annulables jusqu'à la dernière heure.", "1", " dossier", "Voir mes rendez-vous →"),
         ("#compagnies", "flask", "Recherche et essais", "Trois mille essais ouverts : rejoignez-en un si vous le souhaitez, vos données restent à vous.", "214", " traitements trouvés", "Voir les maisons →")]),
   mine="Mes rendez-vous", key="fil-health", md=("Rendez-vous confirmé", "Prenez soin", "de vous.", ["Objet", "Praticien", "Date", "Montant"]), pre="HL"),
 "bank": dict(name="Bank", nav=[("Bank", "bank.html", "hub"), ("Crédit", "bank-simulateur.html", "simulateur"), ("Épargne", "bank-epargne.html", "epargne")],
   co=("Sept établissements", "Une banque par métier.", "Un seul compte pour toutes.", "Anthropic Bank ne se contente pas d'une enseigne : elle tient le comptoir de chaque métier de la finance. Choisissez un établissement pour lire sa fiche, puis ouvrez un dossier depuis le même compte.", "Ouvrir un dossier", "bank-simulateur.html"),
   bd=("Flux et décisions en direct", "Chaque minute,", "une décision expliquée.", "Un extrait du flux mondial : huit opérations parmi les 4 millions de l'heure. Chaque décision est justifiée en clair par Claude Lagos 4.1.", ["Heure", "Opération", "Établissement", "Réf.", "Statut"]),
   acc=("Un compte pour tout", "Emprunter, épargner,", "comprendre.", "Un prêt à Lagos, une épargne à Paris, un virement à Séoul : un seul compte, et pour chaque décision, une explication que vous pouvez relire.",
        [("bank-simulateur.html", "coin", "Simuler un crédit", "Logement, auto, études ou projet : trois offres comparées, avec le coût total et la décision expliquée.", "0", " € de frais de dossier", "Ouvrir le simulateur →"),
         ("bank-epargne.html", "chart", "Épargner et investir", "Projetez votre épargne selon votre profil, et placez-la dans les projets du groupe, au choix.", "+4,1", " % par an en moyenne", "Ouvrir l'épargne →"),
         ("#reservations", "doc", "Mes dossiers", "Vos crédits et placements au même endroit, avec l'explication de chaque décision.", "1", " compte", "Voir mes dossiers →"),
         ("#compagnies", "tower", "Entreprises", "Comptes, trésorerie et financement pour 11 millions d'entreprises, des ateliers aux multinationales.", "11", " M d'entreprises", "Voir les établissements →")]),
   mine="Mes dossiers", key="fil-bank", md=("Dossier validé", "Votre dossier", "est validé.", ["Opération", "Produit", "Effet", "Montant"]), pre="BK"),
 "energy": dict(name="Energy", nav=[("Energy", "energy.html", "hub"), ("Réseau", "energy-reseau.html", "reseau"), ("Mon toit", "energy-offre.html", "offre")],
   co=("Sept producteurs", "Une source par saison.", "Un seul réseau pour toutes.", "Anthropic Energy produit, stocke et distribue : du soleil au noyau de l'atome. Choisissez un producteur pour lire sa fiche, puis souscrivez depuis le même compteur.", "Équiper mon toit", "energy-offre.html"),
   bd=("Centrales et réseau en direct", "Chaque minute,", "le réseau se rééquilibre.", "Un extrait de la salle de conduite : huit mouvements parmi les 12 000 de l'heure. Claude Oracle 6.2 prévoit la demande à 15 minutes.", ["Heure", "Opération", "Producteur", "Zone", "Statut"]),
   acc=("Un compteur pour tout", "Produire, stocker,", "consommer.", "Du toit au réseau continental : un seul compteur qui sait quand acheter, quand vendre et quand garder pour ce soir.",
        [("energy-reseau.html", "grid", "Le réseau en direct", "Production, demande et stockage heure par heure, sur quatre zones, avec la météo qui décide de tout.", "100", " % renouvelable", "Ouvrir le réseau →"),
         ("energy-offre.html", "sun", "Équiper mon toit", "Panneaux, batterie, voiture : le configurateur calcule ce que vous produisez et ce que vous économisez.", "−62", " % de facture", "Ouvrir le configurateur →"),
         ("#reservations", "doc", "Mes abonnements", "Vos installations et vos offres au même endroit. Résiliables à tout moment.", "1", " compteur", "Voir mes abonnements →"),
         ("#compagnies", "atom", "Centrales", "Sept producteurs, une seule conduite : l'énergie la plus propre disponible, à chaque minute.", "400", " M de foyers", "Voir les producteurs →")]),
   mine="Mes abonnements", key="fil-energy", md=("Abonnement confirmé", "Bienvenue", "sur le réseau.", ["Offre", "Installation", "Mise en service", "Abonnement"]), pre="EN"),
 "engineering": dict(name="Engineering", nav=[("Engineering", "engineering.html", "hub"), ("Puces", "engineering-puces.html", "puces"), ("Modèles", "engineering-modeles.html", "modeles")],
   co=("Sept laboratoires", "Un laboratoire par question.", "Une seule recherche pour toutes.", "Anthropic Engineering conçoit les modèles, les puces, les centres de calcul et les robots du groupe. Choisissez un laboratoire pour lire sa fiche, puis commandez ou essayez depuis le même compte.", "Essayer un modèle", "engineering-modeles.html"),
   bd=("Entraînements en direct", "Chaque minute,", "un modèle apprend.", "Un extrait de la file de calcul : huit tâches parmi les 3 000 de l'heure. Chaque modèle est lu de l'intérieur avant de sortir du laboratoire.", ["Heure", "Tâche", "Laboratoire", "Grappe", "Statut"]),
   acc=("Un compte pour tout", "Concevoir, entraîner,", "comprendre.", "Une puce dessinée à Séoul, un modèle entraîné à Lagos, une preuve vérifiée à Paris : un seul compte pour tout le laboratoire.",
        [("engineering-puces.html", "chip", "Concevoir une puce", "Cœurs, mémoire, finesse de gravure : l'atelier calcule la puissance, la chaleur, le prix et le rendement.", "1,4", " nm de gravure", "Ouvrir l'atelier →"),
         ("engineering-modeles.html", "net", "Essayer un modèle", "Claude Lagos et Claude Oracle côte à côte : vitesse, coût, résultats, et la réponse en direct.", "2", " familles", "Ouvrir la salle →"),
         ("#reservations", "doc", "Mes commandes", "Vos lots de puces et vos accès aux modèles au même endroit.", "1", " compte", "Voir mes commandes →"),
         ("#compagnies", "lens", "Interprétabilité", "Chaque modèle lu neurone par neurone avant d'être publié. Les rapports sont ouverts.", "100", " % lus avant sortie", "Voir les laboratoires →")]),
   mine="Mes commandes", key="fil-eng", md=("Commande enregistrée", "Commande", "enregistrée.", ["Objet", "Produit", "Livraison", "Montant"]), pre="EG"),
}

def modal(b):
    t, h, em, l = b["md"]
    d = "".join(f'<div><dt class="mute">{n}</dt><dd data-tk="{k}"></dd></div>' for n, k in [("Référence", "ref"), (l[0], "mis"), (l[1], "veh"), (l[2], "date"), (l[3], "cost")])
    return (f'<section class="sm-mine mb-mine" id="reservations" data-k-mine hidden><h4 class="cap"><i>/</i> {b["mine"]}</h4><ul></ul></section>\n'
            f'<div class="sm-modal" data-k-modal hidden role="dialog" aria-modal="true" aria-label="{t}"><div class="sm-tk"><span class="cap mute">{t}</span><h3 class="display">{h}<em>{em}</em></h3>'
            f'<dl class="cap">{d}</dl><div class="sm-tk-b"><button type="button" class="sx-btn dk" data-close>Fermer</button></div></div></div>')

def hub(k, STAR):
    b = B[k]; c = b["co"]; d = b["bd"]; a = b["acc"]
    th = "".join(f"<span>{x}</span>" for x in d[4])
    cells = "".join(f'<a class="sx-cell" data-ic-host href="{h}"><span class="cap mute">00{i+1}</span><i class="sx-ic" data-ic="{ic}"></i><h3>{t}</h3><p>{p}</p><b>{bg}<small>{sm}</small></b><span class="cap go">{go}</span></a>' for i, (h, ic, t, p, bg, sm, go) in enumerate(a[4]))
    return f'''<section class="sx mb-co" id="compagnies" data-fil-co="{k}">
  <div class="sx-head"><div><span class="cap mute">/ {c[0]}</span><h2 class="display">{c[1]}<em>{c[2]}</em></h2></div><p>{c[3]}</p></div>
  <div class="mb-co-in"><ul class="mb-list" role="tablist"><li class="mb-hl" aria-hidden="true"><i></i></li></ul>
    <div class="mb-card"><div class="mb-ill" aria-hidden="true"></div><span class="cap mb-mode"></span><h3 class="display mb-name"></h3><p class="mb-line"></p><dl class="sx-specs mb-st"></dl>
      <a class="sx-btn mb-go" href="{c[5]}">{c[4]}<span>→</span></a></div></div>
</section>
<section class="sx mb-board" id="direct" data-dark data-fil-board="{k}">
  <div class="sx-head"><div><span class="cap sx-livek">{STAR}{d[0]}</span><h2 class="display">{d[1]}<em>{d[2]}</em></h2></div><p>{d[3]}</p></div>
  <div class="mb-clk cap"><span class="mute">Heure locale</span><b class="mb-now">--:--</b><span class="mute mb-cnt">8 lignes affichées</span></div>
  <div class="mb-tab cap"><div class="mb-th">{th}</div><ol class="mb-rows kb-rows"></ol></div>
</section>
<section class="sx sx-br mb-acc" id="acces">
  <div class="sx-head"><div><span class="cap mute">/ {a[0]}</span><h2 class="display">{a[1]}<em>{a[2]}</em></h2></div><p>{a[3]}</p></div>
  <div class="sx-grid">{cells}</div>
</section>
''' + modal(b)

def tool(k, key, crumb, kicker, h1, em, lead, onlabel, form, left, legs, STAR):
    b = B[k]
    return f'''<section class="mp" data-mp data-fp="{k}-{key}">
  <div class="so-top"><div class="crumbs cap"><a href="{b['nav'][0][1]}">Anthropic {b['name']}</a><span class="mute">/</span><span class="mute">{crumb}</span></div><span class="cap so-on">{STAR}{onlabel}</span></div>
  <div class="sx-head so-h"><div><span class="cap mute">/ {kicker}</span><h1 class="display">{h1}<em>{em}</em></h1></div><p>{lead}</p></div>
  <div class="mp-form" data-dark>{form}</div>
  <div class="mp-body"><div class="mp-list" data-dark>{left}</div>
    <div class="mp-map" data-dark><canvas aria-label="Visualisation"></canvas><div class="mp-leg cap"><span class="l1">{legs[0]}</span><span class="l2">{legs[1]}</span></div></div></div>
</section>
''' + modal(b)

RES = '<p class="mp-sum cap mute"></p><ul class="mp-res"></ul>'
def kp(*items, c=""):
    return f'<div class="fp-kpis {c}">' + "".join(f'<div><span class="cap mute">{l}</span><b data-k="{i}">–</b></div>' for i, l in items) + '</div>'
BARS = '<ul class="fp-bars" data-bars></ul>'

def tools(STAR):
    T = {}
    T["health-rdv"] = tool("health", "rdv", "Rendez-vous", "Agenda mondial", "Un soignant,", "au bon moment.",
        "Choisissez une spécialité et une ville. Claude Oracle 6.2 classe les créneaux par délai et par proximité ; le soignant, lui, reste libre de ses décisions. Les actes sont pris en charge.", "Agenda en direct · 190 000 soignants",
        _fld("Spécialité", _sel("spec", [(i, t) for i, t in enumerate(["Médecine générale", "Cardiologie", "Dermatologie", "Pédiatrie", "Ophtalmologie", "Psychologie", "Dentaire", "Radiologie", "Kinésithérapie", "Gynécologie"])])) +
        _fld("Ville", _sel("city", [(i, t) for i, t in enumerate(["Paris", "Lagos", "Séoul", "San Francisco", "Nairobi", "Lyon", "Tokyo", "Montréal"])])) +
        _fld("Date", '<input type="date" data-f="date">') + _blk("Mode", _seg("md", [("0", "Cabinet"), ("1", "Visio"), ("2", "Domicile")])),
        RES, ("Praticiens à proximité", "Pris en charge"), STAR)
    T["health-suivi"] = tool("health", "suivi", "Suivi", "Jumeau de santé", "Un modèle de vous,", "pour vous devancer.",
        "Réglez votre profil : le jumeau recalcule votre cœur, votre âge biologique et vos risques à dix ans, et dit ce qui change le plus. Simulation fictive, sans valeur médicale.", "Jumeau en direct",
        _rng("age", "Âge", 18, 90, 1, 42) + _blk("Activité", _seg("ac", [("1", "Faible"), ("2", "Modérée"), ("3", "Intense")], 1)) + _rng("sleep", "Sommeil par nuit", 4, 10, .5, 7) + _blk("Stress", _seg("st", [("1", "Bas"), ("2", "Moyen"), ("3", "Haut")], 1)),
        kp(("hr", "Cœur au repos"), ("bp", "Tension"), ("vo", "VO₂ max"), ("ba", "Âge biologique"), ("rk", "Risque cardio, 10 ans"), ("dp", "Sommeil profond")) +
        '<p class="fp-note" data-note></p><button type="button" class="sx-btn fp-go" data-share>Partager avec mon médecin<span>→</span></button>', ("Rythme cardiaque simulé", "Mise à jour toutes les nuits"), STAR)
    T["bank-simulateur"] = tool("bank", "simulateur", "Crédit", "Simulateur", "Emprunter,", "en comprenant tout.",
        "Choisissez un projet, un montant et une durée. Trois offres sont comparées avec leur coût total, et la décision est toujours expliquée. Simulation fictive.", "Décision expliquée · 0 € de frais",
        _blk("Projet", _seg("pj", [("0", "Logement"), ("1", "Auto"), ("2", "Études"), ("3", "Projet")])) + _rng("amt", "Montant", 5000, 800000, 1000, 250000, "w2") + _rng("yrs", "Durée", 1, 30, 1, 20) + _rng("dp", "Apport", 0, 50, 1, 10),
        RES + '<p class="fp-note" data-note></p>', ("Capital remboursé", "Intérêts payés"), STAR)
    T["bank-epargne"] = tool("bank", "epargne", "Épargne", "Épargne et placements", "Faire fructifier,", "sans jargon.",
        "Réglez votre épargne initiale, vos versements et votre horizon. Les trois supports sont projetés avec leur fourchette ; la fourchette est toujours montrée. Simulation fictive.", "Projection · fourchette affichée",
        _rng("init", "Épargne initiale", 0, 200000, 1000, 20000, "w2") + _rng("mens", "Versement mensuel", 0, 3000, 50, 400) + _rng("hor", "Horizon", 1, 40, 1, 15) + _blk("Profil", _seg("pf", [("0", "Prudent"), ("1", "Équilibré"), ("2", "Dynamique")], 1)),
        RES + '<p class="fp-note" data-note></p>', ("Scénario central", "Fourchette basse / haute"), STAR)
    T["energy-reseau"] = tool("energy", "reseau", "Réseau", "Réseau en direct", "Le réseau,", "heure par heure.",
        "Choisissez une zone, une météo et une heure. Voyez qui produit, qui consomme et ce que le stockage rend le soir. Données fictives, simulées à partir d'un modèle simple.", "Conduite du réseau · 400 M de foyers",
        _blk("Zone", _seg("zn", [("0", "Europe"), ("1", "Afrique"), ("2", "Asie"), ("3", "Amériques")])) + _blk("Météo", _seg("wx", [("0", "Dégagé"), ("1", "Nuageux"), ("2", "Venteux")])) + _rng("hr", "Heure", 0, 23.75, .25, 12, "w2") + _blk("Lecture", '<div class="mp-cl cap"><button type="button" class="on" data-play>▶ Auto</button></div>'),
        kp(("pr", "Production"), ("dm", "Demande"), ("sd", "Solde"), ("rn", "Renouvelable"), ("co", "CO₂"), ("px", "Prix du MWh")) + BARS, ("Demande et production sur 24 h", "Curseur : l'heure choisie"), STAR)
    T["energy-offre"] = tool("energy", "offre", "Mon toit", "Configurateur", "Votre toit,", "sa propre centrale.",
        "Réglez la surface, l'orientation, le foyer et la batterie : le configurateur estime ce que vous produisez, ce que vous gardez et ce que vous économisez. Estimation fictive.", "Estimation immédiate · pose en 5 jours",
        _rng("surf", "Toit utile", 10, 200, 5, 60) + _fld("Orientation", _sel("ori", [("1", "Sud"), ("0.93", "Sud-est / sud-ouest"), ("0.86", "Est-ouest"), ("0.7", "Nord")])) + _rng("fy", "Foyer", 1, 8, 1, 4) +
        _blk("Batterie", _seg("bt", [("0", "Aucune"), ("10", "10 kWh"), ("20", "20 kWh"), ("40", "40 kWh")], 1)) + _blk("Voiture", _seg("ev", [("0", "Non"), ("1", "Oui")])),
        kp(("pd", "Production par an"), ("ac", "Autoconsommation"), ("bf", "Facture avant"), ("ba", "Facture après"), ("sv", "Économie par an"), ("rt", "Retour sur investissement")) + '<p class="fp-note" data-note></p><button type="button" class="sx-btn fp-go" data-sub>Souscrire<span>→</span></button>', ("Soleil, panneaux, maison, batterie", "Flux d'énergie"), STAR)
    T["engineering-puces"] = tool("engineering", "puces", "Puces", "Atelier de puces", "Dessiner une puce,", "en dix secondes.",
        "Choisissez une architecture, le nombre de cœurs, la mémoire et la finesse de gravure. L'atelier calcule la puissance, la chaleur, le prix et le rendement de fabrication. Valeurs fictives.", "Atelier photonique · gravure 1,4 nm",
        _fld("Architecture", _sel("ar", [(0, "Photon P1 · inférence"), (1, "Photon P2 · entraînement"), (2, "Lattice X · calcul de pointe")])) + _rng("co", "Cœurs", 64, 4096, 64, 1024, "w2") +
        _blk("Mémoire", _seg("me", [("64", "64 Go"), ("128", "128 Go"), ("256", "256 Go")], 1)) + _blk("Gravure", _seg("nd", [("5", "5 nm"), ("3", "3 nm"), ("1.4", "1,4 nm")], 1)),
        kp(("tp", "Puissance de calcul"), ("w", "Consommation"), ("eff", "Efficacité"), ("pr", "Prix à l'unité"), ("yl", "Rendement de gravure"), ("cl", "Refroidissement")) + '<p class="fp-note" data-note></p><button type="button" class="sx-btn fp-go" data-order>Commander un lot de 1 000<span>→</span></button>', ("Plan de masse de la puce", "Cœurs actifs"), STAR)
    T["engineering-modeles"] = tool("engineering", "modeles", "Modèles", "Salle des modèles", "Un modèle,", "mis à l'épreuve.",
        "Choisissez un modèle et une tâche, lisez ses résultats, puis lancez une réponse en direct. Les chiffres sont fictifs ; la réponse est pré-écrite.", "Salle des modèles · 4 modèles",
        _fld("Modèle", _sel("md", [(0, "Claude Lagos Nano 4.1"), (1, "Claude Lagos 4.1"), (2, "Claude Oracle 6.2"), (3, "Claude Oracle 6.2 Deep")]), "w2") + _blk("Tâche", _seg("tk", [("0", "Texte"), ("1", "Code"), ("2", "Science"), ("3", "Vision")])) + _rng("cx", "Contexte", 8, 2000, 8, 200),
        kp(("lat", "Latence"), ("tps", "Vitesse"), ("cost", "Coût par M de jetons")) + BARS + '<div class="fp-h cap"><span class="mute">Essayer</span><span class="mute" data-ptag></span></div><div class="fp-play" data-prompts></div><div class="fp-term" data-term></div>' +
        '<button type="button" class="sx-btn fp-go" data-gen>Générer la réponse<span>→</span></button><button type="button" class="sx-btn fp-go" data-dep style="margin-top:10px;background:#fff;color:#121212">Obtenir un accès à ce modèle<span>→</span></button>', ("Activation du réseau", "Couches actives"), STAR)
    return T

def pages(ns):
    head, topbar, subnav, footer, star, ROOT = ns["head"], ns["topbar"], ns["subnav"], ns["footer"], ns["star"], ns["ROOT"]
    STAR = star("ls")
    T = tools(STAR)
    out = {}
    for name, frag in T.items():
        k = name.split("-")[0]; b = B[k]
        title = {"rdv": "Rendez-vous", "suivi": "Jumeau de santé", "simulateur": "Simulateur de crédit", "epargne": "Épargne", "reseau": "Réseau en direct", "offre": "Équiper mon toit", "puces": "Atelier de puces", "modeles": "Salle des modèles"}[name.split("-")[1]]
        cur = name.split("-")[1]
        out[name] = (head(f"{title} · Anthropic {b['name']} · 2051", 1, solid=True, css=("space", "mobility", "fil")) + topbar(1) + "\n" +
                     subnav(cur, True, b["nav"], f"Anthropic {b['name']}") + frag + footer(1, js=("icons", "kit", k)))
    return out

def hub_html(k, ns):
    return hub(k, ns["star"]("ls")), subnav_args(k)

def subnav_args(k):
    return dict(nav=B[k]["nav"], label=f"Anthropic {B[k]['name']}")
