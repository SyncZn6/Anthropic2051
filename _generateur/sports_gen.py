# Pages des 22 autres sports d'Anthropic Sports, déclinées du design football.
# Autonome : python3 sports_gen.py  (réutilise l'enveloppe de filiales/football.html pour l'en-tête, la barre et le pied de page)
# Produit : filiales/<sport>.html (catalogue), filiales/<sport>-match.html (match en direct),
#           assets/img/sports/logos/ (vrais logos et drapeaux, via fetch_assets.py), et réécrit les cartes de sports.html.
import os, random, re, json, math, html as _h
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sports_entities import CLUBS, NATIONS, EVENTS
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AST_ONLY = re.search(r' d="(M[^"]+)"', open(os.path.join(ROOT, "assets/logos/LOGO.svg")).read()).group(1)
def star(cls="a"):
    return f'<svg class="{cls}" viewBox="560 150 830 800"><path fill="currentColor" d="{AST_ONLY}"/></svg>'
_shell = open(os.path.join(ROOT, "filiales", "football.html"), encoding="utf-8").read()
_i, _j = _shell.index('<section class="cx"'), _shell.index('</section>') + len('</section>')
SH_PRE, SH_POST = _shell[:_i], _shell[_j:]

LG_DIR = os.path.join(ROOT, "assets", "img", "sports", "logos")
MAN = json.load(open(os.path.join(LG_DIR, "manifest.json")))
def _key(t): return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")
def clean(f):
    """détoure un logo : retire le halo / fond blanc connecté à l'extérieur (remplissage depuis les bords), puis recadre"""
    if not f or not f.startswith("w-"): return f
    from PIL import Image, ImageDraw
    out = "c-" + os.path.splitext(f)[0] + ".png"; dst = os.path.join(LG_DIR, out)
    if os.path.exists(dst): return out
    im = Image.open(os.path.join(LG_DIR, f)).convert("RGBA")
    w, h = im.size; px = im.load()
    opaque0 = sum(1 for y in range(h) for x in range(w) if px[x, y][3] > 128) or 1
    # carte des pixels « traversables » : transparents ou presque blancs
    m = Image.new("L", (w, h), 0); mp = m.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 40 or (min(r, g, b) > 205 and a > 40): mp[x, y] = 255
    for x in range(w):
        for y in (0, h - 1):
            if mp[x, y] == 255: ImageDraw.floodfill(m, (x, y), 128)
    for y in range(h):
        for x in (0, w - 1):
            if mp[x, y] == 255: ImageDraw.floodfill(m, (x, y), 128)
    res = im.copy(); rp = res.load(); removed = 0
    for y in range(h):
        for x in range(w):
            if mp[x, y] == 128:
                if px[x, y][3] > 128: removed += 1
                rp[x, y] = (255, 255, 255, 0)
    if removed / opaque0 > .45:   # logo essentiellement blanc : on ne touche qu'au fond opaque d'origine
        res = im.copy(); rp = res.load()
        for pt in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]:
            if px[pt][3] > 200 and min(px[pt][:3]) > 232: ImageDraw.floodfill(res, pt, (255, 255, 255, 0), thresh=38)
    # lisse la bordure : retire les pixels clairs semi-transparents qui bordent le vide
    a = res.getchannel("A"); bb = a.point(lambda v: 255 if v > 24 else 0).getbbox()
    if bb:
        p = 4; res = res.crop((max(0, bb[0] - p), max(0, bb[1] - p), min(w, bb[2] + p), min(h, bb[3] + p)))
    if f=="w-san-antonio-spurs.png":   # version compacte : l'emblème (éperon + étoile) seul, le logo complet est trop large
        W,H=res.size; res=res.crop((int(W*.355),int(H*.24),int(W*.605),H))
        bb=res.getchannel("A").point(lambda v:255 if v>24 else 0).getbbox()
        if bb: res=res.crop(bb)
    res.save(dst); return out
def asset(e):
    """fichier du vrai logo (Wikipédia) ou, à défaut, du drapeau du pays ; None si rien"""
    n, w, cc = e
    for t in (w or "").split("|"):
        f = MAN.get("w-" + _key(t))
        if f and os.path.exists(os.path.join(LG_DIR, f)): return clean(f)
    f = MAN.get("f-" + cc) if cc else None
    return f if f and os.path.exists(os.path.join(LG_DIR, f)) else None
def gray_map(f):
    """plan de circuit -> PNG en niveaux de gris, fond transparent, traits clairs (aucun filtre CSS nécessaire)"""
    from PIL import Image
    out = "map-" + os.path.splitext(f)[0] + ".png"
    dst = os.path.join(LG_DIR, out)
    if not os.path.exists(dst):
        im = Image.open(os.path.join(LG_DIR, f)).convert("RGBA")
        bg = Image.new("RGBA", im.size, (255, 255, 255, 255)); bg.alpha_composite(im)
        g = bg.convert("L")
        a = g.point(lambda v: min(255, int(max(0, 255 - v) * 1.35)))
        res = Image.new("RGBA", im.size, (255, 255, 255, 0))
        res.putalpha(a)
        res.save(dst)
    return out
def logo_class(f):
    """'mono' : logo sombre et neutre, passé en blanc ; 'solid' : logo qui a son propre fond ; 'col' : logo en couleurs, gardé tel quel"""
    from PIL import Image
    im = Image.open(os.path.join(LG_DIR, f)).convert("RGBA").resize((60, 60))
    px = [p for p in im.getdata() if p[3] > 128]
    if not px: return "col"
    if len(px) / 3600 > .97: return "solid"
    import colorsys
    lum = [(.2126 * r_ + .7152 * g + .0722 * b) / 255 for r_, g, b, a in px]
    dark = sum(1 for l in lum if l < .35) / len(lum)
    sat = sum(colorsys.rgb_to_hsv(r_ / 255, g / 255, b / 255)[1] for r_, g, b, a in px) / len(px)
    val = sum(colorsys.rgb_to_hsv(r_ / 255, g / 255, b / 255)[2] for r_, g, b, a in px) / len(px)
    return "mono" if (dark >= .55 and sat < .45) or (dark >= .85 and val < .35) else "col"
def code3(n):
    w = re.sub(r"[^A-Za-zÀ-ÿ ]", "", n).split()
    return (w[0][:3] if len(w) == 1 or len(w[0]) > 3 else (w[0] + w[1])[:3]).upper()
_fb = open(os.path.join(ROOT, "_generateur", "sports", "football.html"), encoding="utf-8").read()
AST_FL = re.search(r'class="fl2" d="([^"]+)"', _fb).group(1)
_mt = open(os.path.join(ROOT, "_generateur", "sports", "match.html"), encoding="utf-8").read()
BOT_BAND = _mt[_mt.index('<div class="mv-band bot">'):_mt.index('<div class="mv-sum">')].replace("@@STAR@@", star("ls"))

# ---------------------------------------------------------------- logo de ligue
def wordmark(w1, w2, label):
    e1 = int(131 * len(w1)); e2 = int(112 * len(w2))
    asc = w1[-1].lower() in "bdfhklt"      # dernière lettre à hampe : l'étoile se loge en haut à droite (comme « football »)
    end = 428 + e1
    dx = end - 74 - 1316 if asc else end - 50 - 1316
    dy = 0 if asc else 40
    vw = max(end + (190 if asc else 270) - 400, 97 + e2 + 60)
    return (f'<span class="mx-fl"><svg class="fll" viewBox="400 170 {vw} 700" role="img" aria-label="{_h.escape(label)}">'
            '<style>.fll .fl1{font-family:"AS";font-variation-settings:"wght" 300,"opsz" 48;font-weight:300}.fll .fl2,.fll .fl3{fill:currentColor}'
            '.fll .fl4{font-family:"AS";font-variation-settings:"wght" 700,"opsz" 16;font-weight:700}.fll .fl3{font-size:252.45px}</style>'
            f'<path class="fl2" transform="translate({dx} {dy})" d="{AST_FL}"/>'
            f'<text class="fl3" transform="translate(428.18 580.02)"><tspan class="fl4" x="0" y="0" textLength="{e1}" lengthAdjust="spacingAndGlyphs">{w1}</tspan>'
            f'<tspan class="fl1" x="97.76" y="222.75" textLength="{e2}" lengthAdjust="spacingAndGlyphs">{w2}</tspan></text></svg></span>')

# ---------------------------------------------------------------- schémas de terrain (animés)
W_ = 'fill="none" stroke="currentColor" stroke-width="1.2" opacity=".55"'
def _dots(paths, cols=("#fff", "#FF6D05")):
    out = ""
    for k, (p, dur, c) in enumerate(paths):
        out += (f'<circle r="4.2" fill="{c}"><animateMotion dur="{dur}s" repeatCount="indefinite" path="{p}" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .25 1;.45 0 .25 1"/></circle>')
    return out

def diagram(fam):
    O = "#FF6D05"
    if fam == "court":      # tennis / badminton / tennis de table / volley (vue de dessus, filet au centre)
        g = (f'<rect x="20" y="20" width="360" height="200" {W_}/><line x1="200" y1="14" x2="200" y2="226" stroke="currentColor" stroke-width="2.2"/>'
             f'<rect x="60" y="48" width="280" height="144" {W_}/><line x1="60" y1="120" x2="340" y2="120" {W_}/><line x1="110" y1="48" x2="110" y2="192" {W_}/><line x1="290" y1="48" x2="290" y2="192" {W_}/>')
        d = _dots([("M70,80 Q200,20 330,150 Q200,210 70,80", 4.2, "#fff"), ("M330,160 Q200,200 80,70 Q200,20 330,160", 4.2, O)])
    elif fam == "basket":
        g = (f'<rect x="20" y="20" width="360" height="200" {W_}/><line x1="200" y1="20" x2="200" y2="220" {W_}/><circle cx="200" cy="120" r="30" {W_}/>'
             f'<rect x="20" y="75" width="70" height="90" {W_}/><rect x="310" y="75" width="70" height="90" {W_}/><path d="M90 75 A45 45 0 0 1 90 165" {W_}/><path d="M310 75 A45 45 0 0 0 310 165" {W_}/>'
             f'<circle cx="30" cy="120" r="6" {W_}/><circle cx="370" cy="120" r="6" {W_}/>')
        d = _dots([("M60,120 L190,70 L330,120 L220,175 L60,120", 5, "#fff"), ("M340,60 L210,110 L90,60 L200,180 L340,60", 5, O)])
    elif fam == "pitch":    # handball / rugby / hockey sur glace (terrain rectangulaire avec zones)
        g = (f'<rect x="20" y="20" width="360" height="200" rx="40" {W_}/><line x1="200" y1="20" x2="200" y2="220" {W_}/><circle cx="200" cy="120" r="22" {W_}/>'
             f'<line x1="120" y1="20" x2="120" y2="220" stroke="currentColor" opacity=".4"/><line x1="280" y1="20" x2="280" y2="220" stroke="currentColor" opacity=".4"/>'
             f'<path d="M20 90 H44 V150 H20" {W_}/><path d="M380 90 H356 V150 H380" {W_}/>')
        d = _dots([("M60,120 L180,60 L330,130 L210,190 L60,120", 4.6, "#fff"), ("M340,80 L220,150 L110,70 L240,50 L340,80", 4.6, O)])
    elif fam == "rugby":
        g = (f'<rect x="40" y="20" width="320" height="200" {W_}/><line x1="100" y1="20" x2="100" y2="220" {W_}/><line x1="300" y1="20" x2="300" y2="220" {W_}/><line x1="200" y1="20" x2="200" y2="220" {W_}/>'
             f'<path d="M20 100 V140 M20 120 H40 M380 100 V140 M380 120 H360" stroke="currentColor" stroke-width="2"/>'
             + "".join(f'<line x1="{x}" y1="20" x2="{x}" y2="30" {W_}/><line x1="{x}" y1="210" x2="{x}" y2="220" {W_}/>' for x in range(120, 300, 20)))
        d = _dots([("M70,120 L190,80 L320,130 L210,160 L70,120", 4.4, "#fff"), ("M330,90 L220,130 L110,100 L230,60 L330,90", 4.4, O)])
    elif fam == "diamond":  # baseball
        g = (f'<path d="M200 40 L330 140 L200 230 L70 140 Z" {W_}/><path d="M60 140 A140 140 0 0 1 340 140" {W_}/><circle cx="200" cy="150" r="14" {W_}/>'
             f'<rect x="194" y="224" width="12" height="12" {W_}/><rect x="324" y="134" width="12" height="12" {W_}/><rect x="64" y="134" width="12" height="12" {W_}/><rect x="194" y="34" width="12" height="12" {W_}/>')
        d = _dots([("M200,228 L330,140 L200,40 L70,140 L200,228", 5.2, "#fff"), ("M200,150 L200,225 L200,150", 2.6, O)])
    elif fam == "ring":     # boxe / MMA (cage)
        g = (f'<path d="M110 30 H290 L370 110 V130 L290 210 H110 L30 130 V110 Z" {W_}/><path d="M130 54 H270 L346 116 V124 L270 186 H130 L54 124 V116 Z" {W_}/><circle cx="200" cy="120" r="26" {W_}/>'
             f'<line x1="200" y1="30" x2="200" y2="210" {W_} stroke-dasharray="2 4"/>')
        d = _dots([("M130,120 Q165,80 200,120 Q235,160 270,120 Q235,90 200,120 Q165,150 130,120", 3.2, "#fff"), ("M270,110 Q235,150 200,115 Q165,80 130,115 Q165,140 200,125 Q235,100 270,110", 3.2, O)])
    elif fam == "tatami":
        g = (f'<rect x="40" y="20" width="320" height="200" {W_}/><rect x="80" y="50" width="240" height="140" {W_}/>'
             + "".join(f'<line x1="{x}" y1="20" x2="{x}" y2="220" {W_} opacity=".25"/>' for x in range(120, 360, 40))
             + f'<circle cx="170" cy="120" r="9" fill="none" stroke="currentColor"/><circle cx="230" cy="120" r="9" fill="none" stroke="{O}"/>')
        d = _dots([("M170,120 Q200,70 230,120 Q200,170 170,120", 2.8, "#fff"), ("M230,120 Q200,170 170,120 Q200,70 230,120", 2.8, O)])
    elif fam == "track":    # sprint / cyclisme sur piste
        g = (f'<rect x="40" y="40" width="320" height="160" rx="80" {W_}/><rect x="64" y="62" width="272" height="116" rx="58" {W_}/><rect x="88" y="84" width="224" height="72" rx="36" {W_}/>'
             f'<line x1="200" y1="40" x2="200" y2="84" stroke="{O}" stroke-width="2"/>')
        d = _dots([("M200,52 H280 A68,68 0 0 1 280,188 H120 A68,68 0 0 1 120,52 Z", 5.6, "#fff"), ("M200,74 H270 A46,46 0 0 1 270,166 H130 A46,46 0 0 1 130,74 Z", 5.6, O)])
    elif fam == "lanes":    # aviron / voile : couloirs
        g = "".join(f'<line x1="20" y1="{y}" x2="380" y2="{y}" {W_}/>' for y in range(40, 221, 36)) + f'<line x1="360" y1="30" x2="360" y2="230" stroke="{O}" stroke-width="2"/>' + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="currentColor" opacity=".5"/>' for x in range(60, 340, 56) for y in (40, 220))
        d = _dots([("M20,76 L355,76", 5.5, "#fff"), ("M20,112 L350,112", 5.9, O), ("M20,148 L345,148", 6.3, "#fff")])
    elif fam == "sail":     # voile : parcours triangulaire
        g = (f'<path d="M200 36 L330 190 L70 190 Z" {W_} stroke-dasharray="3 4"/><circle cx="200" cy="36" r="6" fill="{O}"/><circle cx="330" cy="190" r="6" fill="{O}"/><circle cx="70" cy="190" r="6" fill="{O}"/>'
             f'<path d="M200 236 V210" {W_}/><path d="M24 40 l8 -6 m-8 6 l8 6" {W_}/>')
        d = _dots([("M200,210 L200,40 L328,188 L72,188 L200,40", 6.5, "#fff"), ("M190,215 L198,50 L320,184 L82,192 L196,48", 6.9, O)])
    elif fam == "slope":    # ski : piste et portes
        g = (f'<path d="M30 20 Q200 90 370 210" {W_} stroke-width="40" opacity=".18"/><path d="M30 20 Q200 90 370 210" {W_}/>'
             + "".join(f'<line x1="{x}" y1="{y-10}" x2="{x}" y2="{y+10}" stroke="{O if i % 2 else "currentColor"}" stroke-width="2.4"/>' for i, (x, y) in enumerate([(90, 50), (140, 68), (190, 88), (240, 120), (290, 150), (340, 192)])))
        d = _dots([("M30,20 Q130,70 200,86 T370,210", 3.8, "#fff"), ("M30,24 Q150,80 210,98 T372,214", 4.1, O)])
    elif fam == "wave":     # surf
        g = "".join(f'<path d="M20 {y} q40 -34 80 0 t80 0 t80 0 t80 0" {W_} opacity="{o}"/>' for y, o in ((70, .35), (110, .6), (150, 1), (190, .5)))
        d = _dots([("M30,150 q40,-60 80,0 t80,0 t80,0 t80,0", 4.5, "#fff"), ("M30,110 q40,-60 80,0 t80,0 t80,0 t80,0", 5, O)])
    elif fam == "course":   # golf : trou
        g = (f'<path d="M30 190 Q110 190 170 140 T350 70" {W_} stroke-width="34" opacity=".2"/><ellipse cx="350" cy="70" rx="36" ry="26" {W_}/><circle cx="352" cy="70" r="4" fill="{O}"/>'
             f'<circle cx="60" cy="190" r="8" {W_}/><ellipse cx="190" cy="108" rx="22" ry="12" {W_}/><ellipse cx="270" cy="150" rx="26" ry="12" {W_}/><line x1="352" y1="70" x2="352" y2="40" stroke="{O}" stroke-width="1.6"/>')
        d = _dots([("M60,190 Q110,190 170,140 T350,70", 4.2, "#fff"), ("M60,190 Q110,160 190,120 T350,70", 4.8, O)])
    elif fam == "wall":     # escalade
        g = f'<rect x="120" y="14" width="160" height="212" {W_}/>' + "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="currentColor" opacity=".45"/>' for x, y in [(150, 200), (230, 180), (170, 150), (250, 130), (160, 100), (240, 75), (190, 45), (210, 28)])
        d = _dots([("M150,200 L230,180 L170,150 L250,130 L160,100 L240,75 L190,45 L210,28", 6, O)])
    elif fam == "arena":    # équitation : carrière avec lettres
        g = (f'<rect x="40" y="40" width="320" height="160" {W_}/>' + "".join(f'<text x="{x}" y="{y}" fill="currentColor" opacity=".55" font-size="12" text-anchor="middle" font-family="Helvetica,Arial">{c}</text>'
             for c, x, y in [("A", 200, 224), ("C", 200, 30), ("E", 28, 124), ("B", 372, 124), ("K", 60, 224), ("H", 60, 30), ("F", 340, 224), ("M", 340, 30)]) + f'<line x1="200" y1="40" x2="200" y2="200" {W_} stroke-dasharray="2 4"/>')
        d = _dots([("M200,190 C60,170 60,70 200,70 C340,70 340,170 200,190", 6, "#fff"), ("M200,190 L120,120 L200,60 L280,120 L200,190", 6.4, O)])
    else:  # circuit (sport automobile)
        g = f'<path d="M60 170 Q40 100 110 90 T210 60 Q270 40 300 90 T350 170 Q300 210 210 190 T60 170 Z" {W_} stroke-width="22" opacity=".18"/><path d="M60 170 Q40 100 110 90 T210 60 Q270 40 300 90 T350 170 Q300 210 210 190 T60 170 Z" {W_}/><line x1="150" y1="170" x2="150" y2="196" stroke="{O}" stroke-width="2.4"/>'
        d = _dots([("M60,170 Q40,100 110,90 T210,60 Q270,40 300,90 T350,170 Q300,210 210,190 T60,170 Z", 4.6, "#fff"), ("M64,174 Q44,104 112,94 T212,64 Q272,44 302,94 T352,174 Q300,214 210,194 T64,174 Z", 4.9, O)])
    return f'<svg class="dg" viewBox="0 0 400 240" role="img" aria-label="Schéma animé de l\'aire de jeu" style="color:#fff">{g}{d}</svg>'

# ---------------------------------------------------------------- données des 22 sports
T = "team"; A = "ath"
CITY_POOL = ["Lyon Aigles", "Porto Marés", "Turin Lames", "Oslo Brumes", "Séville Soleils", "Anvers Docks", "Zurich Cimes", "Naples Volcans",
         "Lisbonne Phares", "Munich Ours", "Lille Cendres", "Valence Orangers", "Gênes Voiles", "Bergen Fjords", "Rotterdam Grues", "Nantes Marées"]
ATHS = ["Mara Voss", "Idris Kone", "Lea Novak", "Tomas Reiter", "Yuki Arai", "Salma Haddad", "Noor Bakker", "Elio Costa", "Ines Marchetti", "Kofi Mensah",
        "Anouk Leroy", "Mateo Silva", "Freja Dahl", "Ravi Menon", "Clara Eze", "Jonas Weil"]

S = {}
def sp(slug, nom, w1, w2, kind, fam, who, venues, lab, period, ev, cols, systitle, sysl, ana, hud, start, rng=(60, 100)):
    S[slug] = dict(slug=slug, nom=nom, w=(w1, w2), kind=kind, fam=fam, who=who, venues=venues, lab=lab, period=period, ev=ev,
                   cols=cols, systitle=systitle, sysl=sysl, ana=ana, hud=hud, start=start, rng=rng)

# lab = 8 libellés de statistiques ; ev = 3 types d'événement ; cols = 4 colonnes du suivi individuel
sp("tennis", "Tennis", "tennis", "masters", "sets", "court", A, ["Court Central, Paris", "Arena Marina, Lisbonne", "Foro Alto, Rome", "Hall des Cimes, Zurich"],
   ["Premiers services", "Aces", "Points gagnants", "Fautes directes", "Points sur 2e service", "Balles de break", "Vitesse 1er service (km/h)", "Distance couverte (m)"],
   "3e set", ["Break", "Ace", "Balle de set"], ["Services", "Aces", "V. max (km/h)", "Courses (m)"], "Jeu", ("Fond de court", "Service-volée"),
   "Le relanceur gagne 54 % des points sur seconde balle : la pression au retour a fait céder le break dès le quatrième jeu.", "Set", 4620)
sp("basketball", "Basketball", "basket", "league", "pts", "basket", T, ["Palais des Sports, Lyon", "Arena Dock, Anvers", "Hall Nord, Oslo", "Gymnase Sol, Séville"],
   ["Tirs réussis", "Tirs à 3 points", "Lancers francs", "Rebonds", "Passes décisives", "Balles perdues", "Interceptions", "Points dans la raquette"],
   "3e quart-temps", ["Panier à 3 pts", "Contre", "Interception"], ["Points", "Rebonds", "Passes", "Minutes"], "Défense", ("Zone 2-3", "Homme à homme"),
   "L'équipe recevante force 11 pertes de balle en défense avancée : chaque possession gagnée vaut en moyenne 1,2 point.", "QT", 2160, (62, 98))
sp("rugby", "Rugby", "rugby", "cup", "pts", "rugby", T, ["Stade des Cimes, Turin", "Parc Atlantique, Nantes", "Murrayfield Nord, Oslo", "Arène Gênes"],
   ["Possession", "Territoire", "Plaquages réussis", "Mêlées gagnées", "Touches gagnées", "Franchissements", "Mètres gagnés", "Pénalités concédées"],
   "2e mi-temps", ["Essai", "Pénalité", "Transformation"], ["Plaquages", "Mètres", "Courses", "Impacts"], "Jeu au pied", ("Occupation", "Mouvement"),
   "La première ligne encaisse 62 impacts à plus de 8 g : le remplacement du pilier avant la 55e minute réduit le risque de commotion de moitié.", "MT", 3300, (6, 34))
sp("hockey", "Hockey sur glace", "hockey", "league", "pts", "pitch", T, ["Glacis Boréal, Oslo", "Aréna Cendres, Lille", "Palais Gel, Bergen", "Patinoire Docks, Rotterdam"],
   ["Tirs", "Tirs cadrés", "Mises en échec", "Mises au jeu gagnées", "Temps en supériorité", "Dégagements", "Pénalités", "Vitesse max (km/h)"],
   "2e période", ["But", "Pénalité 2 min", "Arrêt décisif"], ["Tirs", "Mises en échec", "Glace (min)", "V. max (km/h)"], "Supériorité", ("Box + 1", "Carrousel"),
   "La première ligne tient 47 secondes de présence moyenne : au-delà de 55, le taux de passes réussies chute de 18 %.", "P", 2400, (1, 6))
sp("boxe", "Boxe", "boxing", "series", "rounds", "ring", A, ["Salle Marais, Paris", "Ring des Docks, Anvers", "Arena Nuit, Naples", "Hall Pierre, Gênes"],
   ["Coups portés", "Coups au corps", "Directs réussis", "Crochets", "Esquives", "Précision", "Puissance moyenne (kg)", "Gardes touchées"],
   "Round 7", ["Knock-down", "Avertissement", "Série de coups"], ["Coups", "Précision", "Puissance", "Esquives"], "Garde", ("Orthodoxe", "Gaucher"),
   "Le challenger encaisse 64 % de ses coups à la tête dans les 20 dernières secondes de chaque round : sa garde s'ouvre quand la fatigue dépasse 78 %.", "Round", 1500, (66, 69))
sp("mma", "MMA", "cage", "series", "rounds", "ring", A, ["Octagone Nord, Oslo", "Arena Fer, Rotterdam", "Hall Brasier, Séville", "Dôme Volcan, Naples"],
   ["Frappes", "Frappes significatives", "Amenées au sol", "Soumissions tentées", "Contrôle au sol (min)", "Défense de lutte", "Frappes au corps", "Puissance moyenne (kg)"],
   "Round 3", ["Amenée au sol", "Soumission", "Frappe décisive"], ["Frappes", "Amenées", "Contrôle", "Précision"], "Style", ("Frappe", "Lutte"),
   "Trois amenées au sol sur quatre tentatives : le lutteur gagne 2 min 40 de contrôle et neutralise la frappe adverse.", "Round", 1200, (28, 30))
sp("baseball", "Baseball", "baseball", "league", "pts", "diamond", T, ["Diamond Park, Lisbonne", "Parc des Ancres, Anvers", "Stade Rouge, Valence", "Cendres Field, Lille"],
   ["Frappes", "Coups sûrs", "Retraits sur prises", "Buts volés", "Lancers", "Vitesse max (km/h)", "Points mérités", "Bases sur balles"],
   "6e manche", ["Coup de circuit", "Retrait sur prises", "But volé"], ["Frappes", "Coups sûrs", "Lancers", "V. max (km/h)"], "Lanceur", ("Rotation 5", "Relève longue"),
   "Le lanceur partant a atteint 96 lancers : sa vitesse de balle baisse de 4 km/h, le coude passe en zone de vigilance.", "Manche", 5100, (0, 9))
sp("volleyball", "Volleyball", "volley", "league", "sets", "court", T, ["Salle Océane, Nantes", "Hall des Phares, Lisbonne", "Gymnase Cimes, Zurich", "Dôme Lames, Turin"],
   ["Attaques réussies", "Blocs", "Aces", "Fautes de service", "Réception parfaite", "Points directs", "Détente moyenne (cm)", "Défenses"],
   "4e set", ["Ace", "Contre", "Point de set"], ["Attaques", "Blocs", "Aces", "Détente (cm)"], "Rotation", ("Réception à 3", "Attaque rapide"),
   "La réception passe à 61 % de parfaite : le passeur adverse perd deux options d'attaque rapide au milieu du set.", "Set", 4200)
sp("handball", "Handball", "handball", "league", "pts", "pitch", T, ["Hall Marée, Rotterdam", "Palais Fjord, Bergen", "Arène Soleil, Valence", "Dôme Nord, Munich"],
   ["Tirs", "Tirs cadrés", "Arrêts du gardien", "Contre-attaques", "Exclusions 2 min", "Passes décisives", "Balles perdues", "Vitesse du tir (km/h)"],
   "2e mi-temps", ["But", "Exclusion 2 min", "Arrêt"], ["Buts", "Tirs", "Arrêts", "V. tir (km/h)"], "Défense", ("6-0", "5-1"),
   "Le gardien arrête 38 % des tirs à 9 mètres : la défense 6-0 oblige les ailiers à tirer sous un angle fermé.", "MT", 2820, (14, 30))
sp("badminton", "Badminton", "shuttle", "open", "sets", "court", A, ["Arena Plume, Munich", "Hall Neige, Bergen", "Dôme Sud, Valence", "Salle Ouest, Rotterdam"],
   ["Smashs gagnants", "Points au filet", "Fautes directes", "Échanges > 20 coups", "Dégagements", "Services gagnants", "Vitesse du volant (km/h)", "Distance couverte (m)"],
   "3e jeu", ["Smash gagnant", "Point au filet", "Faute directe"], ["Smashs", "Échanges", "V. volant (km/h)", "Courses (m)"], "Jeu", ("Attaque", "Contre"),
   "Les échanges de plus de 20 coups tournent à l'avantage du joueur de droite : 71 % de points gagnés quand le jeu s'allonge.", "Jeu", 3400)
sp("golf", "Golf", "golf", "tour", "race", "course", A, ["Links des Cimes, Zurich", "Dunes Atlantique, Nantes", "Fairway Phare, Lisbonne", "Green Fjord, Bergen"],
   ["Fairways touchés", "Greens en régulation", "Putts", "Distance de drive (m)", "Sauvetages de par", "Birdies", "Vitesse de tête (km/h)", "Tempo de swing"],
   "Trou 14", ["Birdie", "Eagle", "Sauvetage de par"], ["Drive (m)", "Putts", "Greens", "Tempo"], "Plan de jeu", ("Parcours long", "Putting"),
   "Le tempo de swing reste stable à 3,0 pour 1 : la dispersion des départs a baissé de 22 % depuis le trou 9.", "Trou", 5100)
sp("judo", "Judo", "judo", "grand slam", "judo", "tatami", A, ["Dojo Central, Paris", "Dojo des Docks, Anvers", "Hall Bambou, Séville", "Dojo Nord, Oslo"],
   ["Saisies réussies", "Attaques", "Projections", "Pénalités", "Contrôle au sol (s)", "Tentatives d'immobilisation", "Kumi-kata gagnés", "Fréquence cardiaque max"],
   "Golden score", ["Waza-ari", "Ippon", "Shido"], ["Attaques", "Saisies", "Projections", "FC max"], "Technique", ("Ippon seoi", "Uchi mata"),
   "Le combattant a dominé le kumi-kata 68 % du temps : l'ouverture est venue d'une saisie de manche gagnée à la 2e minute.", "Combat", 600, (0, 2))
sp("aviron", "Aviron", "rowing", "cup", "race", "lanes", T, ["Bassin Olympique, Rotterdam", "Lac Mirande, Zurich", "Canal des Docks, Anvers", "Lagune Sud, Lisbonne"],
   ["Cadence (coups/min)", "Puissance par coup (W)", "Vitesse moyenne (km/h)", "Synchronisation", "Temps au 500 m", "Distance par coup (m)", "FC moyenne", "Écart au leader (s)"],
   "1 500 m", ["Départ canon", "Accélération", "Passage 1 000 m"], ["Cadence", "Watts", "V. moy (km/h)", "Écart (s)"], "Stratégie", ("Départ rapide", "Finish long"),
   "L'équipage maintient 36 coups par minute pour 412 W : l'écart se creuse de 0,3 seconde tous les 250 mètres.", "Course", 360, (1, 3))
sp("voile", "Voile", "sail", "grand prix", "race", "sail", T, ["Baie des Anges, Gênes", "Rade de Brest, Nantes", "Golfe Doré, Valence", "Fjord Bleu, Bergen"],
   ["Vitesse max (nœuds)", "Vitesse moyenne (nœuds)", "Vent réel (nœuds)", "Angle au vent (°)", "Virements réussis", "Distance au but (m)", "Cap (°)", "Gîte (°)"],
   "Bouée 3", ["Virement", "Départ", "Passage de bouée"], ["V. max (nds)", "Vent (nds)", "Virements", "Gîte (°)"], "Cap", ("Bord de près", "Bord de portant"),
   "Un risée de 18 nœuds sur la gauche du plan d'eau offre 120 mètres de gain : le prochain virement est conseillé dans 90 secondes.", "Manche", 2400, (1, 3))
sp("sprint", "Sprint", "sprint", "diamond", "race", "track", A, ["Stade Lumière, Lisbonne", "Piste Bleue, Zurich", "Stade Palme, Séville", "Anneau Nord, Oslo"],
   ["Temps de réaction (s)", "Fréquence de foulée", "Vitesse max (km/h)", "Longueur de foulée (m)", "Temps au 60 m (s)", "Vent (m/s)", "Contact au sol (ms)", "Accélération (m/s²)"],
   "Finale 100 m", ["Départ", "Passage 60 m", "Arrivée"], ["Réaction (s)", "Foulée (m)", "V. max (km/h)", "Contact (ms)"], "Course", ("Départ explosif", "Fin de course"),
   "Temps de réaction de 0,128 s et 44,1 km/h de pointe : l'ischio gauche reste sous 82 % de charge maximale.", "Série", 600, (1, 2))
sp("ski", "Ski alpin", "alpine", "world cup", "race", "slope", A, ["Piste Aigle, Zurich", "Combe Neige, Turin", "Stade Blanc, Oslo", "Piste Fjord, Bergen"],
   ["Vitesse max (km/h)", "Temps intermédiaire 1 (s)", "Temps intermédiaire 2 (s)", "Angle de carre (°)", "Portes passées", "Écart au leader (s)", "Charge sur les genoux (kN)", "Pente max (%)"],
   "Manche 2", ["Intermédiaire", "Faute de trajectoire", "Meilleur temps"], ["V. max (km/h)", "Carre (°)", "Genou (kN)", "Écart (s)"], "Trajectoire", ("Ligne haute", "Ligne directe"),
   "Une carre à 62° sur le virage 11 coûte 4 centièmes : la charge sur le genou externe monte à 5,8 kN.", "Manche", 120, (1, 2))
sp("surf", "Surf", "surf", "tour", "race", "wave", A, ["Plage des Cimes, Nantes", "Baie des Phares, Lisbonne", "Pointe Sud, Valence", "Crique Rouge, Gênes"],
   ["Note de la vague", "Hauteur de vague (m)", "Manœuvres notées", "Durée de la vague (s)", "Priorité", "Vitesse max (km/h)", "Équilibre", "Meilleures vagues"],
   "Heat 2", ["Vague notée", "Aérien", "Tube"], ["Notes", "Vague (m)", "Manœuvres", "V. max (km/h)"], "Heat", ("Gauche", "Droite"),
   "La série de 1,8 m arrive dans 4 minutes : le surfeur en priorité a intérêt à attendre la troisième vague du set.", "Heat", 1200, (5, 9))
sp("equitation", "Équitation", "jumping", "tour", "race", "arena", A, ["Carrière Dorée, Valence", "Manège Royal, Lisbonne", "Parc des Chênes, Munich", "Hippodrome Nord, Lille"],
   ["Obstacles franchis", "Fautes", "Temps (s)", "Vitesse (m/min)", "Foulées entre obstacles", "Hauteur de saut (cm)", "FC du cheval", "Régularité"],
   "Parcours 2", ["Sans-faute", "Barre tombée", "Refus"], ["Fautes", "Temps (s)", "V. (m/min)", "FC cheval"], "Parcours", ("Ligne courte", "Ligne sûre"),
   "Sur la ligne de quatre foulées, le couple gagne 0,6 seconde : la fréquence cardiaque du cheval reste sous 190.", "Parcours", 900, (0, 8))
sp("cyclisme", "Cyclisme", "cycling", "tour", "race", "track", T, ["Col des Phares, Nantes", "Vélodrome Docks, Anvers", "Boucle Cimes, Zurich", "Étape Soleil, Valence"],
   ["Puissance moyenne (W)", "Vitesse moyenne (km/h)", "Dénivelé (m)", "Cadence (tr/min)", "Écart au peloton", "Relais pris", "FC moyenne", "Distance restante (km)"],
   "Étape 14", ["Attaque", "Sprint intermédiaire", "Passage du col"], ["Watts", "Cadence", "FC", "Écart"], "Tactique", ("Échappée", "Peloton"),
   "L'échappée roule à 428 W de puissance normalisée : avec 1 min 20 d'avance, le peloton ne reprend que s'il dépasse 52 km/h.", "Étape", 5000, (1, 3))
sp("escalade", "Escalade", "climbing", "world cup", "race", "wall", A, ["Mur Central, Turin", "Arena Granit, Zurich", "Hall Falaise, Oslo", "Dôme Cordée, Gênes"],
   ["Prises atteintes", "Hauteur (m)", "Temps (s)", "Chutes", "Force de traction (kg)", "FC moyenne", "Mouvements dynamiques", "Bonus"],
   "Finale bloc", ["Top", "Zone", "Chute"], ["Prises", "Temps (s)", "Traction (kg)", "FC"], "Voie", ("Dynamique", "Statique"),
   "Le passage dynamique de la prise 14 demande 78 kg de traction : l'avant-bras droit atteint 91 % de sa charge limite.", "Bloc", 900, (1, 4))
sp("tennis-de-table", "Tennis de table", "table", "tennis pro", "sets", "court", A, ["Hall Pingpong, Anvers", "Salle Argent, Munich", "Dôme Lotus, Lisbonne", "Arena Nord, Bergen"],
   ["Services gagnants", "Coups liftés", "Points sur retour", "Échanges > 8 coups", "Vitesse de balle (km/h)", "Rotation (tr/s)", "Fautes directes", "Distance couverte (m)"],
   "4e manche", ["Service gagnant", "Smash", "Faute directe"], ["Services", "Rotation", "V. balle (km/h)", "Échanges"], "Jeu", ("Topspin", "Blocage"),
   "La balle sort à 142 km/h et 128 tours/s sur le service court : le retour est faible dans 6 cas sur 10.", "Manche", 2400)
sp("sport-automobile", "Sport automobile", "racing", "series", "race", "circuit", T, ["Circuit des Dunes, Valence", "Anneau Atlantique, Nantes", "Autodrome Fjord, Bergen", "Circuit Aigle, Munich"],
   ["Tour rapide (s)", "Vitesse max (km/h)", "Écart au leader (s)", "Usure des pneus (%)", "Arrêts aux stands", "Carburant restant (%)", "Température des freins (°C)", "Position"],
   "Tour 41 / 58", ["Arrêt aux stands", "Tour le plus rapide", "Dépassement"], ["Tours", "V. max (km/h)", "Pneus (%)", "Écart (s)"], "Stratégie", ("Un arrêt", "Deux arrêts"),
   "Les pneus tendres sont à 64 % d'usure : un arrêt dans les 4 tours garde la voiture dans la fenêtre de sortie en piste libre.", "Tour", 3400, (1, 3))

FOOT_NAV = None
VERB = {'race': 'la course', 'rounds': 'le combat', 'judo': 'le combat', 'match': 'le match', 'sets': 'la rencontre'}

def rr(slug): return random.Random(sum(map(ord, slug)) * 7919)

def build_sport(s):
    r = rr(s["slug"]); slug = s["slug"]
    if slug in EVENTS:
        s["mode"] = "events"; d = EVENTS[slug]
        ents = [e for e in d["pool"] if asset(e)]
        evs = d["ev"]
    else:
        s["mode"] = "clubs" if slug in CLUBS else "nations"
        ents = [e for e in (CLUBS.get(slug) or NATIONS.get(slug)) if asset(e)]
        evs = None
    n = min(4, len(ents) // 2)
    ents = ents[:2 * n]
    names = [e[0] for e in ents]; files = [asset(e) for e in ents]
    codes = [code3(x) for x in names]
    tiles = []
    lo, hi = s["rng"]
    soon = ["20:45", "Demain", "Sam. 18:30"]; sst = ["Ce soir", "Demain", "Samedi"]
    for i in range(n):
        a, b = 2 * i, 2 * i + 1
        live = i == 0
        kind = s["kind"]
        if kind == "pts":
            sa, sb = r.randint(lo, hi), r.randint(lo, hi)
            while sa == sb: sb = r.randint(lo, hi)
            mid = f"{sa} – {sb}"
        elif kind == "sets":
            sa, sb = (2, 1) if r.random() > .5 else (1, 2); mid = f"{sa} – {sb}"
        elif kind == "rounds":
            sa = sb = 0; mid = s["period"]
        elif kind == "judo":
            sa, sb = 1, 0; mid = "1 – 0"
        else:
            sa, sb = 1, 2; g = r.randint(12, 194); mid = f"+{g // 60}:{g % 60:02d}"
        if not live: mid = soon[i - 1]
        t = dict(a=names[a], b=names[b], ca=files[a], cb=files[b], live=live, st=(f"En direct · {s['period']}" if live else sst[i - 1]), mid=mid,
                 x=["0%", "-6%", "6%", "-3%"][i], y=["0%", "3%", "-2%", "4%"][i], z=["1", "1.18", "1.28", "1.08"][i], sa=sa, sb=sb)
        if evs:
            en, wt, cc, lieu = evs[i]
            ef = None
            for tt in (wt or "").split("|"):
                f = MAN.get("w-" + _key(tt))
                if f and os.path.exists(os.path.join(LG_DIR, f)): ef = clean(f); break
            ef = ef or MAN.get("f-" + cc)
            if slug == "sport-automobile" and ef and (ef.startswith("w-") or ef.startswith("c-")):
                ef = "map-" + os.path.splitext(ef)[0] + ".png"; gray_map(ef[4:].rsplit(".", 1)[0] and [k for k in os.listdir(LG_DIR) if os.path.splitext(k)[0] == ef[4:-4] and not k.startswith("map-")][0])
            t.update(ev=en, evf=ef, flag=MAN.get("f-" + cc), lieu=lieu, a=en, ca=ef, evk=("flag" if not (ef and (ef.startswith("w-") or ef.startswith("c-") or ef.startswith("map-"))) else ("map" if slug == "sport-automobile" else logo_class(ef))))
        else:
            t["lieu"] = (f"Domicile · {names[a]}" if s["mode"] == "clubs" else s["venues"][i % len(s["venues"])])
        tiles.append(t)
    s["tiles"], s["names"], s["codes"], s["files"] = tiles, names, codes, files
    return s

def sport_nav(s):
    items = [("Sports", "sports.html", "sports"), (s["nom"], s["slug"] + ".html", "me"), ("Espace personnel", "sports-espace.html", "espace")]
    return items

def subnav_s(s, cur):
    a = "".join('<a href="%s"%s><i>0%d</i>%s</a>' % (h, ' class="here"' if k == cur else "", i + 1, t) for i, (t, h, k) in enumerate(sport_nav(s)))
    return f'<nav class="subnav first" aria-label="Navigation Sports"><span class="cap">/ Anthropic Sports</span><div>{a}</div></nav>\n'

LGP = "../assets/img/sports/logos/"
def catalogue(s):
    slug, nom = s["slug"], s["nom"]; ev = s["mode"] == "events"
    t0 = s["tiles"][0]
    tiles_html = ""
    wm_t = "" if ev else wordmark(s["w"][0], s["w"][1], s["w"][0].capitalize() + " " + s["w"][1])
    for i, t in enumerate(s["tiles"]):
        href = f"{slug}-match.html" if t["live"] else ""
        if ev:
            ph = (f'<span class="ph ph-vs"><img src="../assets/img/sports/{slug}.webp" alt="" loading="lazy" style="object-position:{[15, 85, 40, 65][i % 4]}% {[30, 60, 80, 20][i % 4]}%">'
                  f'<span class="vs one"><img class="{t["evk"]}" src="{LGP}{t["ca"]}" alt="{_h.escape(t["a"])}"></span><span class="grid-fx" data-local data-soft data-lines="0" data-cols="8" data-n="1"></span></span>')
        else:
            ph = (f'<span class="ph ph-vs"><img src="../assets/img/sports/{slug}.webp" alt="" loading="lazy" style="object-position:{[15, 85, 40, 65][i % 4]}% {[30, 60, 80, 20][i % 4]}%">'
                  f'{wm_t}<span class="vs"><img src="{LGP}{t["ca"]}" alt=""><i>vs</i><img src="{LGP}{t["cb"]}" alt=""></span>'
                  f'<span class="grid-fx" data-local data-soft data-lines="0" data-cols="8" data-n="1"></span></span>')
        tiles_html += (f'<button class="cx-t{" on" if i == 0 else ""}" type="button" data-i="{i}" data-kind="{"live" if t["live"] else "soon"}" data-href="{href}" '
                       f'data-a="{_h.escape(t["a"])}" data-b="{_h.escape(t["b"])}" data-ca="{t["ca"]}" data-cb="{t["cb"]}" data-st="{t["st"]}" data-mid="{t["mid"]}" data-lieu="{_h.escape(t["lieu"])}" '
                       f'data-x="{t["x"]}" data-y="{t["y"]}" data-z="{t["z"]}" data-flag="{t.get("flag") or ""}" data-k="{t.get("evk") or ""}" aria-label="{_h.escape(t["a"])}">{ph}'
                       f'<span class="cap cx-ts{" live" if t["live"] else ""}"><i></i>{t["st"]}</span></button>')
    verb = VERB[s["kind"] if s["kind"] in ("race", "rounds", "judo") else ("match" if s["mode"] == "clubs" else "sets")]
    if ev:
        card = (f'<div class="cx-vs"><span class="cx-r1"><img class="cx-flag" src="{LGP}{t0.get("flag")}" alt=""><span class="cap cx-st live">{star("ls")}{t0["st"]}</span></span>'
                f'<img class="cx-ca {t0.get("evk")}" src="{LGP}{t0["ca"]}" alt="{_h.escape(t0["a"])}"><b class="cx-sc">{t0["mid"]}</b><img class="cx-cb" src="{LGP}{t0["cb"]}" alt="">'
                f'<span class="cx-a">{_h.escape(t0["a"])}</span><span class="cap cx-meta">{_h.escape(t0["lieu"])}</span><span class="cx-b">{_h.escape(t0["b"])}</span></div>')
        wm = ""
    else:
        card = (f'<div class="cx-vs"><span class="cx-r1"><span class="cap cx-st live">{star("ls")}{t0["st"]}</span></span>'
                f'<img class="cx-ca" src="{LGP}{t0["ca"]}" alt="{_h.escape(t0["a"])}"><b class="cx-sc">{t0["mid"]}</b><img class="cx-cb" src="{LGP}{t0["cb"]}" alt="{_h.escape(t0["b"])}">'
                f'<span class="cx-a">{_h.escape(t0["a"])}</span><span class="cap cx-meta">{_h.escape(t0["lieu"])}</span><span class="cx-b">{_h.escape(t0["b"])}</span></div>')
        wm = wordmark(s["w"][0], s["w"][1], s["w"][0].capitalize() + " " + s["w"][1])
    return f'''<section class="cx cx-sp{" cx-ev" if ev else ""}{" cx-nat" if s["mode"] == "nations" else ""}" data-cx data-dark data-crests="{LGP}" data-cext="none">
  <div class="cx-bg"><img class="cx-im" src="../assets/img/sports/{hero(slug)}" alt="" style="--x:0%;--y:0%;--z:1"></div>
  <div class="grid-fx" data-cols="8" data-n="3" data-soft></div>
  <div class="cx-shade"></div>
  <div class="cx-top"><div class="crumbs cap"><a href="sports.html">Anthropic Sports</a><span class="mute">/</span><a href="sports.html#sports">Sports</a><span class="mute">/</span><span class="mute">{nom}</span></div></div>
  <div class="cx-card">
    {wm}
    {card}
  </div>
  <div class="cx-act"><a class="cx-go" href="{slug}-match.html">Regarder {verb}</a><span class="cx-soon cap">Bientôt disponible</span></div>
  <div class="cx-low">
    <div class="cx-chips cap"><button type="button" class="on" data-f="all">Tous</button><button type="button" data-f="live">En direct</button><button type="button" data-f="soon">À venir</button></div>
    <div class="cx-row">{tiles_html}</div>
  </div>
</section>'''

def pct(a, b): return round(100 * a / (a + b), 1) if a + b else 50

# ---------------------------------------------------------------- graphiques de la page match (pixels, bandes alternées)
HEAT = {"basketball": "Carte des tirs", "hockey": "Zones de tir", "rugby": "Occupation du terrain", "handball": "Zones de tir", "baseball": "Zone de strike",
        "volleyball": "Zones d'attaque", "tennis": "Placement des coups", "badminton": "Placement des volants", "tennis-de-table": "Placement des balles",
        "judo": "Zones de combat sur le tatami", "boxe": "Occupation du ring", "sport-automobile": "Zones de dépassement du circuit", "cyclisme": "Zones d'attaque sur le parcours",
        "golf": "Dispersion des coups d'approche", "ski": "Vitesse sur la piste", "surf": "Zones de vague utilisées", "voile": "Zones du plan d'eau", "aviron": "Intensité des coups de rame",
        "sprint": "Intensité sur 100 m", "escalade": "Prises utilisées sur la voie", "equitation": "Obstacles les plus touchés", "mma": "Zones de frappe"}
PER = {"basketball": ("Q", 4, "Points par quart-temps", (14, 34)), "hockey": ("P", 3, "Tirs par période", (4, 16)), "rugby": ("MT", 2, "Points par mi-temps", (6, 28)),
       "handball": ("MT", 2, "Buts par mi-temps", (10, 20)), "baseball": ("M", 9, "Points par manche", (0, 4)), "volleyball": ("Set ", 4, "Points par set", (14, 26)),
       "tennis": ("Set ", 3, "Jeux par set", (2, 7)), "badminton": ("Set ", 3, "Points par set", (12, 22)), "tennis-de-table": ("Set ", 5, "Points par set", (6, 11)),
       "judo": ("Min ", 4, "Actions par minute", (0, 6)), "boxe": ("R", 8, "Coups touchés par round", (6, 22))}
def _cell(x, y, sz, cl, d=0):
    return f'<rect class="px {cl}" style="--d:{d}ms" x="{x:.1f}" y="{y:.1f}" width="{sz:.1f}" height="{sz:.1f}"/>'
def charts(s, r, A_, B_, ca, cb):
    """renvoie (bandes noire+blanche à insérer avant les événements, section à insérer dans la bande blanche finale)"""
    kind, slug, labs = s["kind"], s["slug"], s["lab"]
    leg = f'<div class="lg cap"><span><i class="la"></i>{ca}</span><span><i class="lb"></i>{cb}</span></div>'
    # --- 1) bande noire : écart minute par minute (colonnes de pixels) / positions par tour
    if kind == "race":
        prog = sorted([r.uniform(.55, .92) for _ in range(6)], reverse=True); names = [ca, cb, "#3", "#4", "#5", "#6"]; cl = ["gA", "gB", "gO", "gO", "gO", "gO"]; rws = ""
        for k in range(6):
            n_ = int(prog[k] * 60)
            rws += (f'<div class="pxr"><span class="cap">{names[k]}</span><div class="pxb" style="grid-template-columns:repeat(60,1fr);max-width:none">' +
                    "".join(f'<i class="{cl[k] if q < n_ else "gE"}" style="--d:{k * 60 + q * 8}ms"></i>' for q in range(60)) + f'</div><b>{int(prog[k] * 100)}<i> %</i></b></div>')
        t1 = "Progression en direct"; svg1 = f'<div class="gr-grid wide">{rws}</div>'
        sub1 = "1 case = 1/60 de l'épreuve · la ligne d'arrivée est à droite"
    else:
        N, RW, P = 80, 8, 15; W, H = N * P, 2 * RW * P + 8; v = 0; vals = []
        for i in range(N): v += r.uniform(-1, 1) * 2.1; vals.append(v)
        m = max(8, max(abs(x) for x in vals)); cells = ""
        for i, x in enumerate(vals):
            k = round(abs(x) / m * RW)
            for row in range(RW):
                up = row < k and x > 0; dn = row < k and x < 0
                cells += _cell(i * P + 4, (RW - 1 - row) * P + 4, P - 8, "gA" if up else "gE", i * 12)
                cells += _cell(i * P + 4, (RW + row) * P + 8, P - 8, "gB" if dn else "gE", i * 12)
        t1 = "Qui mène, minute après minute"; svg1 = __import__("sports_charts").pack(f'<svg viewBox="0 0 {W} {H}">{cells}</svg>')
        sub1 = f"au-dessus : {ca} devant · en dessous : {cb} devant · 1 case = 1 point d'écart"
    hdr = f'<div class="mv-dh"><span class="cap mv-dh-k"><i></i>Claude Lagos 4.1 · lecture graphique</span><h2 class="mv-dt">{s["nom"]}<em>en pixels.</em></h2></div>'
    sec1 = f'<div class="gr-sec"><h4 class="cap"><i class="sl">/</i> {t1}</h4>{svg1}{leg}<span class="mute">{sub1}</span></div>'
    # --- 2) et 4) : graphiques propres au sport (terrain du sport en pixels + graphiques de données)
    import sports_charts as SC
    (t_a, h_a), (t_b, h_b), (t_c, h_c), (t_d, h_d) = SC.parts(slug, r, leg)
    sx = lambda t, h: f'<div class="gr-sec"><h4 class="cap"><i class="sl">/</i> {t}</h4>{h}</div>'
    band2 = (f'<div class="mv-dk mv-gr" data-dark>{hdr}<div class="gr-two">{sx(t_a, h_a)}{sx(t_b, h_b)}</div></div>'
             f'<div class="mv-lt mv-gr" data-light>{sec1}<div class="gr-two">{sx(t_c, h_c)}{sx(t_d, h_d)}</div></div>')
    sec = ""
    return band2, sec

def match_page(s):
    slug, nom, r = s["slug"], s["nom"], rr(s["slug"] + "m")
    t = s["tiles"][0]; A_, B_ = s["names"][0], s["names"][1]; ev = s["mode"] == "events"
    ca, cb = s["codes"][0], s["codes"][1]
    kind = s["kind"]
    # score principal
    if kind in ("pts", "sets"): L, Rr, mid = str(t["sa"]), str(t["sb"]), None
    elif kind == "rounds": L, Rr = "67", "66"
    elif kind == "judo": L, Rr = "1", "0"
    else: L, Rr = "1", "2"
    sc_lab = {"pts": "Points", "sets": "Sets", "rounds": "Cartes des juges", "judo": "Waza-ari", "race": "Classement"}[kind]
    # statistiques (8 libellés -> 2 groupes de 4)
    rows = []
    for lab in s["lab"]:
        a = round(r.uniform(8, 70), 1); b = round(r.uniform(8, 70), 1)
        a, b = (int(a), int(b)) if r.random() > .4 else (a, b)
        rows.append((lab, a, b, pct(a, b)))
    def sr(rows_):
        return "".join(f'<li><b>{a}</b><span>{lab}</span><b>{b}</b><div class="bar"><i style="--a:{p}%"></i></div></li>' for lab, a, b, p in rows_)
    key = "".join(f'<div><span class="cap">{lab}</span><b>{a}<i>–</i>{b}</b><div class="kb"><i style="--a:{p}%"></i></div><small>{"Avantage " + (A_ if p >= 50 else B_)} · lecture Claude Lagos</small></div>' for lab, a, b, p in rows[:4])
    # événements
    evs = ""
    for k in range(6):
        ty = s["ev"][k % 3]; who = (A_ if r.random() > .5 else B_)
        evs += (f'<li class="{"g" if k % 3 == 0 else ""}"><b>{(k + 1) * 6 + r.randint(0, 4)}’</b><div><span class="cap mute">{ty}</span>'
                f'<strong>{who.split()[-1]}</strong><em>{who} · {s["lab"][k % 8].lower()}</em></div></li>')
    # tableau individuel
    ths = "".join(f"<th>{c}</th>" for c in s["cols"])
    prow = ""
    for k in range(5):
        side = A_ if k % 2 == 0 else B_
        nm = ATHS[(k * 3 + 1) % 16]
        vals = "".join(f"<td>{r.randint(4, 98)}</td>" for _ in s["cols"])
        ch = r.randint(52, 93)
        prow += f'<tr><td><b>{nm}</b></td><td>{side}</td>{vals}<td><span>{ch} %</span><div class="bar" style="width:70px"><i style="--a:{ch}%"></i></div></td></tr>'
    CH = charts(s, r, A_, B_, ca, cb)
    sysl = f'<li><span>{ca}</span><b>{s["sysl"][0]}</b><em>plan principal</em></li><li><span>{cb}</span><b>{s["sysl"][1]}</b><em>réponse tactique</em></li>'
    verb = {"race": "course", "rounds": "combat", "judo": "combat"}.get(kind, "match" if s["who"] == T else "rencontre")
    ana = (f'<p class="q">{s["ana"]}</p><p>Claude Lagos suit {nom.lower()} en continu : capteurs portés, caméras et positions sont recoupés chaque seconde pour détecter la fatigue et le risque de blessure.</p>'
           f'<p>{A_.split()[0]} garde l’avantage sur « {s["lab"][0].lower()} », tandis que {B_.split()[0]} compense sur « {s["lab"][1].lower()} ».</p>'
           f'<p class="cap mute">Probabilités · victoire {ca} {int(r.uniform(52, 71))} % · victoire {cb} {int(r.uniform(18, 40))} %</p>')
    ia, ib = LGP + s["files"][0], LGP + s["files"][1]
    mid_hud = f'{t["mid"]}' if ev else f'{L}<i>–</i>{Rr}'
    evl = f'<img class="mh-ev {t.get("evk")}" src="{LGP}{t["ca"]}" alt="">' if ev else ""
    hud = (f'<div class="mh">{evl}<img class="mh-i" src="{ia}" alt=""><span class="mh-t">{ca}</span><b class="mh-s">{mid_hud}</b><span class="mh-t">{cb}</span><img class="mh-i" src="{ib}" alt="">'
           f'<span class="mh-p"><i class="mv-min">12’</i> · {s["period"]}</span></div>')
    return f'''<section class="mv mv-sp">
  <div class="mv-top"><div class="crumbs cap"><a href="sports.html">Anthropic Sports</a><span class="mute">/</span><a href="{slug}.html">{nom}</a><span class="mute">/</span><span class="mute">{ca} – {cb}</span></div><span class="st live cap"><i></i>En direct · {(t["a"] if ev else s["w"][0].capitalize() + " " + s["w"][1].capitalize())} · {s["period"]}</span></div>
  <div class="mv-player" data-live data-start="{s["start"]}">
    <div class="mv-img"><img src="../assets/img/sports/{hero(slug)}" alt="{nom} en direct : {A_} contre {B_}"></div>
    <div class="grid-fx" data-local data-soft data-still data-cols="8" data-n="2"></div>
    <div class="mv-band top"><div class="mv-hud">{hud}</div></div>
    {BOT_BAND}
  <div class="mv-sum">
    <span class="t">{A_}</span><span class="s">{('<b>' + t["mid"] + '</b>') if ev else ('<b>' + L + '</b><i>–</i><b>' + Rr + '</b>')}</span><span class="t r">{B_}</span>
    <div class="mv-meta cap mute"><span><span class="mv-min">12’</span> · {s["period"]}</span><span>{t["lieu"]}</span><span>{sc_lab if not ev else "Écart au leader"}</span><span>Suivi Claude Lagos 4.1</span></div>
  </div>

  <div class="mv-dk" data-dark>
  <div class="mv-dh"><span class="cap mv-dh-k"><i></i>Claude Lagos 4.1 · {ca} – {cb} · mis à jour chaque seconde</span><h2 class="mv-dt">{"La " + verb if verb != "match" else "Le match"}<em>en données.</em></h2></div>
  <div class="mv-3d">
    <figure class="mv-3a"><figcaption><h4 class="cap"><i class="sl">/</i> {s["systitle"]} · positions en direct</h4><div class="lg cap mute"><span><i class="pa"></i>{ca}</span><span><i class="pb"></i>{cb}</span><span><i class="po"></i>Point clé</span></div></figcaption><canvas data-court="{slug}" aria-label="Vue 3D du terrain avec la position des joueurs"></canvas><span class="cap mute mv-hint">Glissez pour tourner le terrain</span></figure>
  </div>
  </div>
  <div class="mv-lt">
  <div class="mv-key">{key}</div>
  <div class="tag cap mv-tag"><span>/ Statistiques</span><span class="mute">Claude Lagos 4.1 · mise à jour chaque seconde</span></div>
  <div class="mv-stats"><div class="mv-grp"><h4 class="cap"><i class="sl">/</i> Jeu</h4><div class="mv-th cap"><span>{ca}</span><span>{cb}</span></div><ul class="mv-sr">{sr(rows[:4])}</ul></div>
  <div class="mv-grp"><h4 class="cap"><i class="sl">/</i> Physique</h4><div class="mv-th cap"><span>{ca}</span><span>{cb}</span></div><ul class="mv-sr">{sr(rows[4:])}</ul></div>
  <div class="mv-grp"><h4 class="cap"><i class="sl">/</i> {s["systitle"]}</h4><div class="mv-th cap"><span>{ca}</span><span>{cb}</span></div><ul class="mv-sys">{sysl}</ul></div>
  <div class="mv-grp"><h4 class="cap"><i class="sl">/</i> Événements</h4><ul class="mv-ev">{evs[:evs.index("</li>", evs.index("</li>") + 5) + 5]}</ul></div></div>
  </div>
  {CH[0]}
  <div class="mv-dk mv-bk" data-dark>
  <div class="mv-row">
    <div class="mv-box"><h4 class="cap"><i class="sl">/</i> Événements du {verb}</h4><ul class="mv-ev">{evs}</ul></div>
    <div class="mv-box mv-ai"><h4 class="cap"><i class="sl">/</i> Analyse · Claude Lagos 4.1</h4>{ana}</div>
  </div>
  </div>
  <div class="mv-lt">
  {CH[1]}
  <div class="mv-box mv-players"><h4 class="cap"><i class="sl">/</i> Suivi individuel</h4>
    <div class="tw"><table><thead><tr><th>Nom</th><th>Équipe</th>{ths}<th>Charge</th></tr></thead><tbody>{prow}</tbody></table></div></div>
  <div class="mv-more"><a class="pill" href="{slug}.html">Toutes les rencontres <span class="dot">‹</span></a></div>
  </div>
</section>
<script src="../assets/js/sports3d.js"></script>'''

def hero(slug):
    """photo plein cadre (page catalogue + page match) : version « arène » si elle existe, sinon la photo d'origine"""
    return slug + ("-arene.webp" if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "img", "sports", slug + "-arene.webp")) else ".webp")

def write_sport(s):
    slug, nom = s["slug"], s["nom"]
    for fn, ttl, body, cur in ((slug, f"{nom} · Anthropic Sports · 2051", catalogue(s), "me"),
                               (slug + "-match", f"{s['names'][0]} – {s['names'][1]} · {nom} · Anthropic Sports · 2051", match_page(s), "me")):
        pre = re.sub(r"<title>.*?</title>", "<title>" + _h.escape(ttl) + "</title>", SH_PRE, flags=re.S)
        pre = re.sub(r'<nav class="subnav.*?</nav>\n?', lambda m: subnav_s(s, cur), pre, flags=re.S)
        pg = pre + body + SH_POST
        pg = re.sub(r'(<i class="[^"]*") style="--d:\d+ms"', r'\1', pg)
        open(os.path.join(ROOT, "filiales", fn + ".html"), "w", encoding="utf-8").write(pg)

for _s in S.values():
    write_sport(build_sport(_s))


# ---- index de recherche (équipes + 10 meilleurs joueurs par sport) pour la page Sports
FN = ["Mara","Idris","Léa","Tomas","Yuki","Salma","Noor","Elio","Inès","Kofi","Anouk","Ravi","Sven","Amara","Luca","Naïa","Joon","Carmen","Tariq","Elsa","Mateo","Aiko","Omar","Livia","Dario","Mei","Jonas","Zoé","Kenji","Rosa"]
LN = ["Voss","Kone","Novak","Reiter","Arai","Haddad","Bakker","Costa","Marchetti","Mensah","Leroy","Menon","Lindqvist","Okafor","Ferrante","Ibarra","Park","Duval","Nasser","Holm","Vidal","Sato","Benali","Moretti","Weber","Tan","Hartmann","Girard","Mori","Silva"]
def search_index():
    import json as _j
    out = {}
    for sl, s in S.items():
        r = rr(sl + "idx")
        pool = CLUBS.get(sl) or NATIONS.get(sl) or (EVENTS[sl]["pool"] if sl in EVENTS else [])
        teams = [e[0] for e in pool]
        if sl in EVENTS: teams = [e[0] for e in EVENTS[sl]["ev"]] + teams
        names = set(); pl = []
        score = sorted([round(r.uniform(8.1, 9.9), 1) for _ in range(10)], reverse=True)
        for k in range(10):
            while True:
                nm = r.choice(FN) + " " + r.choice(LN)
                if nm not in names: names.add(nm); break
            pl.append([nm, teams[k % len(teams)] if teams else "", str(score[k]).replace(".", ",")])
        out[sl] = dict(n=s["nom"], t=teams, p=pl, l=s["lab"][0])
    open(os.path.join(ROOT, "assets", "js", "sports-index.js"), "w", encoding="utf-8").write("window.SPORTS_INDEX=" + _j.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";")
search_index()

# ---- sports.html : toutes les cartes mènent maintenant à la page du sport
_p = os.path.join(ROOT, "filiales", "sports.html")
_t = open(_p, encoding="utf-8").read()
_t = re.sub(r'<button class="spk-card" type="button" data-sport="([a-z\-]+)" aria-pressed="false">', r'<a class="spk-card" href="\1.html" data-sport="\1">', _t)
_t = _t.replace('<span class="off">Sélectionner →</span><span class="onl"><i></i>Sélectionné</span>', '<span class="off lnk">Voir les matchs →</span>')
_t = _t.replace('</span></div></button>', '</span></div></a>')
_t = re.sub(r'(img/sports/[a-z\-]+)\.jpg', r'\1.webp', _t)
if 'sports-index.js' not in _t: _t = _t.replace('<script src="../assets/js/sports.js"', '<script src="../assets/js/sports-index.js"></script>\n<script src="../assets/js/sports.js"', 1)
open(_p, "w", encoding="utf-8").write(_t)
print("ok", len(S), "sports")
