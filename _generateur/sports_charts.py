# -*- coding: utf-8 -*-
"""Graphiques propres à chaque sport (terrain/surface du sport en pixels + graphiques de données spécifiques)."""
import math, html as _h

_uid = [0]
GAUSS = lambda r, m, s: r.gauss(m, s)


import re as _re
_RX = _re.compile(r'<rect class="([^"]*)"(?: style="[^"]*")? x="([\d.\-]+)" y="([\d.\-]+)" width="([\d.]+)" height="([\d.]+)"(?: fill-opacity="([\d.]+)")?/>')
def pack(svg):
    """regroupe les cases <rect> en quelques <path> (même classe, même opacité) : pages beaucoup plus légères"""
    groups = {}; order = []
    def sub(m):
        cl, x, y, w, h, op = m.groups(); k = (cl, op)
        if k not in groups: groups[k] = []; order.append(k)
        xf, yf, wf, hf = float(x), float(y), float(w), float(h)
        groups[k].append(f"M{xf:.1f} {yf:.1f}h{wf:.1f}v{hf:.1f}h-{wf:.1f}z")
        return ""
    rest = _RX.sub(sub, svg)
    paths = "".join(f'<path class="{cl}"{(" fill-opacity=" + chr(34) + op + chr(34)) if op else ""} d="{"".join(d)}"/>' for (cl, op), d in ((k, groups[k]) for k in order))
    i = rest.index("</svg>") if "</svg>" in rest else len(rest)
    return rest[:i] + paths + rest[i:]

# ---------------------------------------------------------------- canevas de cases
class Cv:
    def __init__(s, W, H):
        s.W, s.H = W, H; s.lc = set(); s.mask = None; s.hm = None; s.extra = []   # extra : (x, y, classe)
    def X(s, u): return u * (s.W - 1)
    def Y(s, v): return v * (s.H - 1)
    def put(s, x, y, cl=None):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < s.W and 0 <= y < s.H:
            if cl: s.extra.append((x, y, cl))
            else: s.lc.add((x, y))
    def seg(s, x0, y0, x1, y1, dash=0, cl=None):
        n = int(max(abs(x1 - x0), abs(y1 - y0)) * 1.5) + 1
        for i in range(n + 1):
            if dash and (i // dash) % 2: continue
            t = i / n; s.put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, cl)
    def line(s, u0, v0, u1, v1, dash=0, cl=None): s.seg(s.X(u0), s.Y(v0), s.X(u1), s.Y(v1), dash, cl)
    def rect(s, u0, v0, u1, v1, dash=0):
        s.line(u0, v0, u1, v0, dash); s.line(u0, v1, u1, v1, dash); s.line(u0, v0, u0, v1, dash); s.line(u1, v0, u1, v1, dash)
    def arc(s, cu, cv, ru, a0, a1, dash=0):
        r = ru * (s.W - 1); n = max(8, int(abs(a1 - a0) / 180 * math.pi * r * 1.6))
        for i in range(n + 1):
            if dash and (i // dash) % 2: continue
            a = math.radians(a0 + (a1 - a0) * i / n); s.put(s.X(cu) + r * math.cos(a), s.Y(cv) + r * math.sin(a))
    def circ(s, cu, cv, ru, dash=0): s.arc(cu, cv, ru, 0, 360, dash)
    def poly(s, pts, close=True, dash=0, cl=None):
        for i in range(len(pts) - (0 if close else 1)):
            a, b = pts[i], pts[(i + 1) % len(pts)]; s.line(a[0], a[1], b[0], b[1], dash, cl)
    def spline(s, pts, close=False, cl=None, step=.02):
        P = pts[:]; n = len(P); out = []
        for i in range(n if close else n - 1):
            p0, p1, p2, p3 = P[(i - 1) % n] if (close or i) else P[0], P[i], P[(i + 1) % n], P[(i + 2) % n] if (close or i + 2 < n) else P[-1]
            for k in range(0, 21):
                t = k / 20; t2, t3 = t * t, t * t * t
                out.append(tuple(.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)))
        for a, b in zip(out, out[1:]): s.line(a[0], a[1], b[0], b[1], 0, cl)
        return out

def _pip(x, y, poly):
    c = False
    for i in range(len(poly)):
        x0, y0 = poly[i]; x1, y1 = poly[(i + 1) % len(poly)]
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0: c = not c
    return c

# ---------------------------------------------------------------- surfaces : (W,H), dessin, hotspots (A attaque vers la droite ; B = miroir si mirror)
def S_bball(c):
    c.rect(0, 0, 1, 1); c.rect(.32, 0, .68, .404); c.circ(.5, .404, .12); c.circ(.5, .112, .02); c.line(.44, .05, .56, .05)
    c.line(.06, 0, .06, .298); c.line(.94, 0, .94, .298); c.arc(.5, .112, .475, 22, 158)
    c.arc(.5, .112, .04, 0, 180)
def S_hockey(c):
    c.rect(0, 0, 1, 1); c.line(.5, 0, .5, 1); c.line(.375, 0, .375, 1); c.line(.625, 0, .625, 1); c.line(.055, 0, .055, 1); c.line(.945, 0, .945, 1)
    c.circ(.5, .5, .075); [c.circ(u, v, .028) for u in (.17, .83) for v in (.28, .72)]; c.rect(.035, .44, .055, .56); c.rect(.945, .44, .965, .56)
    c.arc(.055, .5, .03, -90, 90); c.arc(.945, .5, .03, 90, 270)
def S_rugby(c):
    c.rect(0, 0, 1, 1); [c.line(u, 0, u, 1) for u in (.0833, .9167, .5)]; [c.line(u, 0, u, 1, 3) for u in (.267, .733, .417, .583)]
    for u in (.0833, .9167): c.line(u, .44, u, .56); c.line(u - .008, .44, u + .008, .44); c.line(u - .008, .56, u + .008, .56)
def S_handball(c):
    c.rect(0, 0, 1, 1); c.line(.5, 0, .5, 1); c.arc(0, .5, .15, -90, 90); c.arc(1, .5, .15, 90, 270); c.arc(0, .5, .225, -90, 90, 3); c.arc(1, .5, .225, 90, 270, 3)
    c.rect(-.0, .43, .012, .57); c.rect(.988, .43, 1, .57); c.line(.175, .46, .175, .54); c.line(.825, .46, .825, .54)
def S_base(c):
    cx, cy = c.X(.5), c.Y(.9)
    c.seg(cx, cy, cx + 34, cy - 34); c.seg(cx, cy, cx - 34, cy - 34)
    c.arc(.5, .9, .6, -135, -45); R = .6 * (c.W - 1)
    pts = [(.5, .9), (.74, .68), (.5, .46), (.26, .68)]; c.poly(pts)
    for p in pts[1:]: c.rect(p[0] - .012, p[1] - .012, p[0] + .012, p[1] + .012)
    c.circ(.5, .68, .03); c.arc(.5, .68, .26, -145, -35, 2)
    c.mask = lambda x, y: (y <= cy + 1 and abs(x - cx) <= (cy - y) + 1 and math.hypot(x - cx, y - cy) <= R)
def S_volley(c):
    c.rect(0, 0, 1, 1); c.line(.5, -0, .5, 1); c.line(.333, 0, .333, 1, 2); c.line(.667, 0, .667, 1, 2); c.line(.5, 0, .5, 1)
def S_tennis(c):
    c.rect(0, 0, 1, 1); c.line(0, .125, 1, .125); c.line(0, .875, 1, .875); c.line(.5, .02, .5, .98); c.line(.231, .125, .231, .875); c.line(.769, .125, .769, .875); c.line(.231, .5, .769, .5)
def S_bad(c):
    c.rect(0, 0, 1, 1); c.line(0, .075, 1, .075); c.line(0, .925, 1, .925); c.line(.5, 0, .5, 1); c.line(.352, 0, .352, 1); c.line(.648, 0, .648, 1)
    c.line(.057, 0, .057, 1, 2); c.line(.943, 0, .943, 1, 2); c.line(0, .5, .352, .5); c.line(.648, .5, 1, .5)
def S_tt(c):
    c.rect(0, 0, 1, 1); c.line(.5, -0, .5, 1); c.line(.497, 0, .497, 1); c.line(0, .5, 1, .5, 2)
def S_judo(c):
    c.rect(0, 0, 1, 1); c.rect(.1, .1, .9, .9); c.circ(.5, .5, .04); c.line(.45, .5, .55, .5)
    c.put(c.X(.3), c.Y(.5), None)
def S_boxe(c):
    c.rect(0, 0, 1, 1); c.rect(.06, .06, .94, .94); c.rect(.12, .12, .88, .88, 2); c.rect(.18, .18, .82, .82, 2)
    for u, v in ((.04, .04), (.96, .04), (.04, .96), (.96, .96)): c.rect(u - .03, v - .03, u + .03, v + .03)
def S_mma(c):
    pts = [(.5 + .495 * math.cos(math.radians(22.5 + 45 * k)), .5 + .495 * math.sin(math.radians(22.5 + 45 * k))) for k in range(8)]
    c.poly(pts); c.circ(.5, .5, .24); c.circ(.5, .5, .06)
    P = [(c.X(u), c.Y(v)) for u, v in pts]; c.mask = lambda x, y: _pip(x, y, P)
TRACK = [(.12, .62), (.2, .3), (.36, .18), (.5, .3), (.62, .14), (.82, .2), (.9, .45), (.78, .6), (.62, .5), (.5, .74), (.3, .86), (.16, .78)]
def S_auto(c):
    pts = c.spline(TRACK, True)
    cells = set()
    for u, v in pts:
        for dx in (0, 1):
            for dy in (0, 1): cells.add((int(round(c.X(u))) + dx, int(round(c.Y(v))) + dy))
    c.lc = {p for p in cells if 0 <= p[0] < c.W and 0 <= p[1] < c.H}; c.hm = set(c.lc); c.track = pts
def S_golf(c):
    L = c.spline([(.34, .94), (.3, .7), (.4, .45), (.36, .2)]); R = c.spline([(.66, .94), (.7, .7), (.64, .45), (.62, .2)])
    c.circ(.5, .12, .16); c.rect(.44, .93, .56, .98); [c.circ(u, v, .035) for u, v in ((.27, .5), (.72, .38), (.6, .26))]
def S_ski(c):
    for i in range(0, 20):
        v = .04 + i * .047; u = .5 + (.2 if i % 2 else -.2)
        c.line(u, v, u, v + .03)
    c.line(.04, 0, .04, 1); c.line(.96, 0, .96, 1)
def S_surf(c):
    c.spline([(0, .34), (.25, .28), (.5, .34), (.75, .26), (1, .33)]); c.spline([(0, .9), (.3, .86), (.6, .92), (1, .88)])
    c.spline([(0, .42), (.25, .36), (.5, .42), (.75, .34), (1, .4)], False, None); c.line(.0, .95, 1, .95, 2)
def S_voile(c):
    c.circ(.5, .1, .02); c.circ(.36, .9, .02); c.circ(.64, .9, .02); c.line(.2, .78, .8, .78); c.line(.5, .12, .5, .76, 3); c.line(.5, .12, .36, .88, 3); c.line(.5, .12, .64, .88, 3)
    for k in range(5): c.line(.5, .0, .5, .0)
    c.line(.5, .0, .5, .05)
def S_row(c):
    for k in range(7): c.line(0, k / 6, 1, k / 6, 2)
    for u in (.25, .5, .75): c.line(u, 0, u, 1, 2)
    c.line(0, 0, 0, 1); c.line(1, 0, 1, 1)
def S_sprint(c):
    for k in range(9): c.line(0, k / 8, 1, k / 8)
    for u in (0, 1): c.line(u, 0, u, 1)
    for u in (.2, .4, .6, .8): c.line(u, 0, u, 1, 2)
def S_climb(c):
    c.rect(0, 0, 1, 1)
    for v in (.25, .5, .75): c.line(0, v, 1, v, 2)
    c.line(.5, 0, .5, 1, 2)
def S_eq(c):
    c.rect(0, 0, 1, 1)
    FEN = [(.16, .72), (.3, .3), (.46, .22), (.6, .5), (.5, .78), (.74, .72), (.86, .4), (.7, .16), (.34, .56), (.2, .46)]
    c.fen = FEN
    for u, v in FEN:
        c.line(u - .025, v, u + .025, v); c.line(u - .025, v - .02, u - .025, v + .02); c.line(u + .025, v - .02, u + .025, v + .02)

# ---------------------------------------------------------------- spécification des surfaces par sport
HS = lambda *a: list(a)
SPEC = {
 "basketball": dict(W=60, H=56, f=S_bball, mirror=False, hot=HS((.5, .14, .05, 3), (.5, .3, .07, 2), (.36, .38, .05, 1), (.64, .38, .05, 1), (.12, .22, .05, 1.2), (.88, .22, .05, 1.2), (.5, .62, .06, 1.2), (.2, .5, .06, .8), (.8, .5, .06, .8)),
                    t1="Carte des tirs", l1=("panier", "tir manqué"), t2="Zones chaudes · San Antonio", c=("cols", "Points par quart-temps", "Q", 4, (14, 34)), d=("grid", "Qui marque, panier après panier", ["QT1", "QT2", "QT3", "QT4"], 14)),
 "hockey": dict(W=84, H=36, f=S_hockey, mirror=True, hot=HS((.82, .5, .04, 3), (.76, .3, .05, 1.5), (.76, .7, .05, 1.5), (.66, .5, .06, 1.2), (.9, .2, .03, .8), (.9, .8, .03, .8)),
                t1="Carte des tirs", t2="Zones de pression", c=("cols", "Tirs par période", "P", 3, (4, 16)), d=("grid", "Mises en jeu gagnées par zone", ["Zone off.", "Zone neutre", "Zone déf."], 12)),
 "rugby": dict(W=84, H=49, f=S_rugby, mirror=True, hot=HS((.86, .5, .04, 3), (.74, .3, .06, 1.5), (.74, .7, .06, 1.5), (.62, .5, .08, 1.2), (.9, .15, .03, 1), (.9, .85, .03, 1)),
               t1="Essais, pénalités et drops", t2="Occupation du terrain", c=("cols", "Mètres gagnés par couloir", "C", 5, (8, 40)), d=("grid", "Mêlées, touches et rucks", ["Mêlées", "Touches", "Rucks"], 12)),
 "handball": dict(W=84, H=42, f=S_handball, mirror=True, hot=HS((.8, .5, .04, 2), (.9, .15, .03, 1.4), (.9, .85, .03, 1.4), (.86, .5, .03, 1.4), (.78, .3, .04, 1), (.78, .7, .04, 1)),
                  t1="Carte des tirs", t2="Zones de tir", c=("cols", "Buts par mi-temps", "MT", 2, (10, 20)), d=("grid", "Duel avec le gardien, par poste", ["Aile G", "Arrière G", "Pivot", "Arrière D", "Aile D"], 8)),
 "baseball": dict(W=70, H=66, f=S_base, mirror=False, hot=HS((.5, .3, .12, 2), (.72, .42, .06, 1.2), (.28, .42, .06, 1.2), (.58, .68, .05, 1.4), (.42, .68, .05, 1.4), (.5, .55, .08, 1.5)),
                  t1="Carte des frappes", t2="Où tombent les balles", c=("cols", "Points par manche", "M", 9, (0, 4)), d=("grid", "Lanceurs : strikes et balles", ["Départ", "Relève", "Fermeur"], 14)),
 "volleyball": dict(W=84, H=42, f=S_volley, mirror=True, hot=HS((.88, .15, .05, 1.5), (.88, .5, .05, 1.3), (.88, .85, .05, 1.5), (.6, .15, .04, 1.2), (.6, .5, .04, 1), (.6, .85, .04, 1.2)),
                    t1="Où tombent les attaques", t2="Zones d'attaque 1 à 6", c=("cols", "Points par set", "Set ", 4, (14, 26)), d=("grid", "Série de points, set par set", ["Set 1", "Set 2", "Set 3", "Set 4"], 16)),
 "tennis": dict(W=84, H=39, f=S_tennis, mirror=True, hot=HS((.66, .3, .04, 1.4), (.66, .7, .04, 1.4), (.9, .5, .05, 1.4), (.88, .15, .04, 1), (.88, .85, .04, 1), (.58, .5, .04, 1)),
                t1="Placement des coups gagnants", t2="Zones de retour", c=("grid", "Jeux gagnés, set par set", ["Set 1", "Set 2", "Set 3"], 8), d=("delta", "Écart de points, jeu après jeu", 16)),
 "badminton": dict(W=84, H=38, f=S_bad, mirror=True, hot=HS((.88, .2, .04, 1.4), (.88, .8, .04, 1.4), (.7, .5, .05, 1.4), (.96, .5, .03, 1), (.6, .3, .04, 1)),
                   t1="Atterrissage des smashs", t2="Zones de volants", c=("cols", "Points par set", "Set ", 3, (12, 22)), d=("cols", "Durée des échanges (coups)", "", 5, (2, 14), ["1–4", "5–8", "9–12", "13–16", "17+"])),
 "tennis-de-table": dict(W=84, H=47, f=S_tt, mirror=True, hot=HS((.62, .5, .05, 1.4), (.88, .2, .05, 1.4), (.88, .8, .05, 1.4), (.75, .5, .1, 1)),
                         t1="Impacts des balles", t2="Zones de rebond", c=("cols", "Points par set", "Set ", 5, (6, 11)), d=("cols", "Longueur des échanges", "", 4, (3, 16), ["1–3", "4–6", "7–9", "10+"])),
 "judo": dict(W=60, H=60, f=S_judo, mirror=False, hot=HS((.5, .5, .12, 3), (.3, .3, .06, 1), (.7, .7, .06, 1), (.3, .7, .06, 1), (.7, .3, .06, 1)),
              t1="Attaques et projections", t2="Zones de combat sur le tatami", c=("cols", "Actions par minute", "Min ", 4, (0, 6)), d=("grid", "Chronologie des scores (1 case = 15 s)", ["Waza-ari", "Yuko", "Shido", "Attaques"], 16)),
 "boxe": dict(W=56, H=56, f=S_boxe, mirror=False, hot=HS((.5, .5, .1, 3), (.18, .18, .06, 1), (.82, .82, .06, 1), (.3, .5, .07, 1), (.7, .5, .07, 1)),
              t1="Échanges de coups touchés", t2="Occupation du ring", c=("grid", "Cartes des juges (10–9), round par round", ["Juge 1", "Juge 2", "Juge 3"], 8), d=("cols", "Coups touchés par round", "R", 8, (6, 22))),
 "mma": dict(W=60, H=60, f=S_mma, mirror=False, hot=HS((.5, .5, .1, 3), (.25, .3, .07, 1.2), (.75, .7, .07, 1.2), (.3, .72, .06, 1), (.72, .28, .06, 1)),
             t1="Frappes, amenées au sol et soumissions", t2="Contrôle de la cage", c=("grid", "Cartes des juges, round par round", ["Juge 1", "Juge 2", "Juge 3"], 5), d=("cols", "Frappes significatives par round", "R", 5, (8, 40))),
 "sport-automobile": dict(W=84, H=48, f=S_auto, mirror=False, hot=[], t1="Dépassements sur le circuit", t2="Vitesse tout au long du tour", c=("stints", "Relais et pneumatiques", ["FER", "MER", "RBR", "MCL"], 3), d=("delta", "Écart FER – MER, tour après tour", 24)),
 "cyclisme": dict(W=84, H=40, f=None, kind="profile", hot=[], t1="Profil de l'étape et attaques", t2="Intensité de l'effort", c=("stints", "Zones de puissance du leader", ["Leader", "Poursuivant", "Peloton"], 3), d=("delta", "Écart échappée – peloton, kilomètre par kilomètre", 24)),
 "golf": dict(W=44, H=84, f=S_golf, mirror=False, kind="golf", hot=HS((.5, .55, .06, 2), (.5, .2, .05, 2), (.4, .5, .08, 1), (.62, .5, .07, 1)), t1="Dispersion des coups", t2="Zones d'arrivée des balles", c=("grid", "Carte de score, trou par trou (orange = meilleur)", ["Trous 1–9", "Trous 10–18"], 9), d=("cols", "Strokes gained par catégorie", "", 4, (2, 12), ["Départ", "Approche", "Petit jeu", "Putting"])),
 "ski": dict(W=40, H=90, f=S_ski, mirror=False, kind="ski", hot=[], t1="Trajectoires entre les portes", t2="Vitesse sur la piste", c=("delta", "Écart de temps, porte par porte", 20), d=("cols", "Temps intermédiaires", "Split ", 4, (3, 9))),
 "surf": dict(W=84, H=44, f=S_surf, mirror=False, kind="surf", hot=[], t1="Trajectoires des vagues surfées", t2="Zones de la vague utilisées", c=("cols", "Notes par vague", "V", 6, (3, 10)), d=("grid", "Priorité, minute après minute", ["Priorité"], 30)),
 "voile": dict(W=60, H=70, f=S_voile, mirror=False, kind="voile", hot=[], t1="Trajectoires et virements", t2="Densité de la flotte", c=("delta", "Écart de vitesse (VMG), bord après bord", 14), d=("cols", "Position à chaque marque", "M", 4, (1, 6))),
 "aviron": dict(W=90, H=36, f=S_row, mirror=False, kind="row", hot=[], t1="Positions des bateaux tous les 500 m", t2="Cadence de pagaie", c=("delta", "Écart par tranche de 250 m", 8), d=("cols", "Cadence (coups/min) par 500 m", "", 4, (30, 40), ["0–500", "500–1000", "1000–1500", "1500–2000"])),
 "sprint": dict(W=90, H=30, f=S_sprint, mirror=False, kind="sprint", hot=[], t1="Positions tous les 20 m", t2="Vitesse de pointe", c=("delta", "Écart de vitesse, tranche de 10 m", 10), d=("cols", "Réaction et temps de passage", "", 4, (1, 9), ["Réaction", "30 m", "60 m", "100 m"])),
 "escalade": dict(W=36, H=60, f=S_climb, mirror=False, kind="climb", hot=[], t1="La voie et les prises", t2="Repos et chutes", c=("grid", "Prises atteintes par tentative", ["Tentative 1", "Tentative 2", "Tentative 3"], 18), d=("cols", "Temps par section (s)", "S", 5, (6, 30))),
 "equitation": dict(W=84, H=48, f=S_eq, mirror=False, kind="eq", hot=[], t1="Parcours et fautes", t2="Allure sur le parcours", c=("grid", "Fautes par obstacle", ["Cavalier A", "Cavalier B"], 10), d=("delta", "Écart de temps par obstacle", 10)),
}

for _k, _v in SPEC.items(): _v['W'] = int(_v['W'] * 1.5); _v['H'] = int(_v['H'] * 1.5)

# ---------------------------------------------------------------- rendu
def _cells_svg(cv, heat, mk, flat=False):
    """rendu en points, en vue inclinée (même traitement que les terrains 3D du site) ; flat=True : vue de face"""
    W, H = cv.W, cv.H; Hp = H if flat else H * .6; o = []
    def P(x, y):
        if flat: return x + .5, y + .5, 1.0
        t = (y + .5) / H; sc = .5 + .5 * t
        return W / 2 + (x + .5 - W / 2) * sc, Hp * (.5 * t + .25 * t * t) / .75, sc
    def dot(x, y, k, cl, op=None, style=""):
        X, Y, sc = P(x, y); z = k * sc
        extra = f' fill-opacity="{op:.2f}"' if op is not None else ""
        o.append(f'<rect class="{cl}"{style} x="{X - z / 2:.2f}" y="{Y - z / 2:.2f}" width="{z:.2f}" height="{z:.2f}"{extra}/>')
    for y in range(0, H, 3):
        for x in range(0, W, 3):
            if cv.mask is None or cv.mask(x, y): dot(x, y, .22, "gE")
    for (x, y), v in heat.items(): v = round(v * 6) / 6; dot(x, y, .4 + .6 * v, "px gA", .25 + .75 * v, f' style="--d:{x * 9}ms"')
    for x, y in cv.lc: dot(x, y, .62, "gL")
    for x, y, cl in cv.extra: dot(x, y, .8 if cl != "gO" else .6, "px " + cl, None, f' style="--d:{x * 9}ms"')
    for x, y, cl in mk: dot(x + .5, y + .5, 1.7, "px " + cl, None, f' style="--d:{x * 9}ms"')
    return pack(f'<svg viewBox="0 0 {W} {Hp:.1f}" class="sf">{"".join(o)}</svg>')

def _sample(cv, hot, r, n, mirror_frac=0.5, mirror=False):
    tot = sum(h[3] for h in hot); out = []
    for i in range(n):
        side = "A" if (not mirror or r.random() > mirror_frac) else "B"
        if not mirror: side = "A" if r.random() > .45 else "B"
        for _ in range(30):
            q = r.random() * tot; h = hot[0]
            for hh in hot:
                q -= hh[3]
                if q <= 0: h = hh; break
            u, v = r.gauss(h[0], h[2]), r.gauss(h[1], h[2] * .8)
            if mirror and side == "B": u = 1 - u
            x, y = int(cv.X(u)), int(cv.Y(v))
            if 0 <= x < cv.W - 1 and 0 <= y < cv.H - 1 and (cv.mask is None or cv.mask(x, y)): out.append((x, y, "gA" if side == "A" else "gB")); break
    return out

def _heat(cv, pts, sd, mask_cells=None, norm=1.0):
    heat = {}
    if not pts: return heat
    for y in range(cv.H):
        for x in range(cv.W):
            if mask_cells is not None and (x, y) not in mask_cells: continue
            if cv.mask and not cv.mask(x, y): continue
            v = sum(math.exp(-((x - px) ** 2 + (y - py) ** 2) / (2 * sd * sd)) for px, py in pts[::1])
            if v > .14: heat[(x, y)] = min(1, v / norm)
    return heat

def _paths_for(slug, cv, r):
    """renvoie (marqueurs V1, cases de chemin pour A, B)"""
    W, H = cv.W, cv.H; mk = []; pa = []
    def trace(pts, cl):
        c2 = Cv(W, H); out = c2.spline(pts, False, cl)
        for x, y, k in c2.extra: cv.extra.append((x, y, k))
        return [(c2.X(u), c2.Y(v)) for u, v in out]
    if slug == "ski":
        gates = [(.5 + (.2 if i % 2 else -.2), .04 + i * .047) for i in range(20)]
        A = [(.5 + (g[0] - .5) * .55 + r.uniform(-.02, .02), g[1] + .015) for g in gates]; B = [(.5 + (g[0] - .5) * .45 + r.uniform(-.03, .03), g[1] + .015) for g in gates]
        trace(B, "gB"); pa = trace(A, "gA")
    elif slug == "surf":
        def ride(o, k):
            return [(.72 - o * .02, .3), (.6, .52 + k), (.52, .31), (.4, .55 - k), (.3, .34), (.2, .5), (.1, .38)]
        trace(ride(1, .0), "gB"); pa = trace(ride(0, .03), "gA")
        pa += trace([(.9, .32), (.8, .5), (.72, .3), (.64, .52)], "gA")
    elif slug == "voile":
        def tack(k, off):
            p = [(.5, .8)]; u = .5; n = 5 + k
            for i in range(1, n + 1): u = (.22 + off) if i % 2 else (.78 - off); p.append((u, .8 - i * .66 / n))
            p.append((.5, .12)); return p
        trace(tack(1, .03), "gB"); pa = trace(tack(0, 0), "gA")
    elif slug == "escalade":
        route = [(.5, .96), (.4, .84), (.6, .72), (.45, .6), (.62, .48), (.5, .34), (.38, .2), (.5, .06)]
        for u, v in route:
            for dx in (0, 1):
                for dy in (0, 1): cv.extra.append((int(cv.X(u)) + dx, int(cv.Y(v)) + dy, "gO"))
        for _ in range(26):
            cv.extra.append((r.randint(2, cv.W - 3), r.randint(2, cv.H - 3), "gO"))
        trace(route, "gA"); trace(route[:5] + [(.54, .56)], "gB"); pa = trace(route, "gA")
    elif slug == "golf":
        trace([(.5, .94), (.52, .55), (.5, .17), (.5, .12)], "gA"); trace([(.5, .94), (.42, .52), (.58, .24), (.52, .12)], "gB"); pa = [(cv.X(.5), cv.Y(.55)), (cv.X(.5), cv.Y(.2))]
    elif slug == "equitation":
        F = cv.fen; trace([(u, v) for u, v in F], "gA"); pa = [(cv.X(u), cv.Y(v)) for u, v in F]
        for u, v in r.sample(F, 2): cv.extra.append((int(cv.X(u)) - 1, int(cv.Y(v)) - 1, "gB")); cv.extra.append((int(cv.X(u)), int(cv.Y(v)) - 1, "gB"))
    return pa

def surface(slug, r, mode):
    """mode 1 : événements ; mode 2 : zones (chaleur)"""
    sp = SPEC[slug]; cv = Cv(sp["W"], sp["H"]); kind = sp.get("kind"); heat = {}; mk = []
    if kind == "profile":   # cyclisme : profil d'étape
        W, H = cv.W, cv.H; prof = []
        for x in range(W):
            t = x / (W - 1); h = .18 + .22 * math.exp(-((t - .3) ** 2) / .01) + .5 * math.exp(-((t - .62) ** 2) / .012) + .6 * math.exp(-((t - .88) ** 2) / .006) + .05 * math.sin(t * 30)
            prof.append(min(.98, h))
        for x in range(W):
            top = int(H - 1 - prof[x] * (H - 4)); slope = abs(prof[min(W - 1, x + 1)] - prof[max(0, x - 1)])
            for y in range(top, H):
                if mode == 1:
                    cv.extra.append((x, y, "gO" if y > top else ("gA" if slope > .035 else "gB")))
                else:
                    cv.extra.append((x, y, "gA" if r.random() < .15 + 6 * slope + (.25 if y == top else 0) else "gE"))
        if mode == 1:
            for t, cl in ((.34, "gA"), (.66, "gA"), (.9, "gB")):
                x = int(t * (W - 1)); top = int(H - 1 - prof[x] * (H - 4))
                for y in range(max(0, top - 6), top): cv.extra.append((x, y, cl))
                for dx in (1, 2): cv.extra.append((x + dx, max(0, top - 6), cl))
        return _cells_svg(cv, {}, [], True)
    sp["f"](cv)
    if slug == "sport-automobile":
        tr = [(cv.X(u), cv.Y(v)) for u, v in cv.track]
        if mode == 1:
            for t in (.1, .27, .5, .66, .82):
                i = int(t * (len(tr) - 1)); x, y = tr[i]; cv.extra.append((int(x), int(y), "gA")); cv.extra.append((int(x) + 1, int(y) + 1, "gB"))
            x, y = tr[0]; cv.extra.append((int(x), int(y) - 1, "gA"))
        else:
            for i, (x, y) in enumerate(tr):
                v = .5 + .5 * math.sin(i / 10 + 1)
                for dx in (0, 1):
                    for dy in (0, 1): heat[(int(x) + dx, int(y) + dy)] = max(heat.get((int(x) + dx, int(y) + dy), 0), .15 + .85 * v)
        cv.lc = set() if mode == 2 else cv.lc
        return _cells_svg(cv, heat, [])
    if sp.get("hot"):
        pts = _sample(cv, sp["hot"], r, 70, mirror=sp.get("mirror"))
        if mode == 1: mk = pts
        else:
            hot = sp["hot"]; P = []
            for h in hot:
                for _ in range(int(h[3] * 6)): P.append((cv.X(h[0] + r.gauss(0, h[2])), cv.Y(h[1] + r.gauss(0, h[2]))))
                if sp.get("mirror"):
                    for _ in range(int(h[3] * 2)): P.append((cv.X(1 - h[0] + r.gauss(0, h[2])), cv.Y(h[1] + r.gauss(0, h[2]))))
            heat = _heat(cv, P, max(2.4, cv.W / 24), None, norm=2.6)
    else:
        pa = _paths_for(slug, cv, r)
        if mode == 2:
            cv.extra = [e for e in cv.extra if e[2] == "gO"]
            heat = _heat(cv, [(x + r.gauss(0, 1.2), y + r.gauss(0, 1.2)) for x, y in pa for _ in range(1)], max(2.2, cv.W / 18), None, norm=1.5)
        if slug in ("aviron", "sprint"):
            lanes = 6 if slug == "aviron" else 8; cv.extra = []
            for ln in range(lanes):
                for k, t in enumerate((.25, .5, .75, 1) if slug == "aviron" else (.2, .4, .6, .8, 1)):
                    u = t - .02 - r.uniform(0, .05) + (.01 if ln == 2 else 0) + (-.005 if ln == 3 else 0)
                    v = (ln + .5) / lanes; x, y = int(cv.X(u)) - 1, int(cv.Y(v)) - 1
                    cl = "gA" if ln == 2 else ("gB" if ln == 3 else "gO")
                    if mode == 1:
                        for dx in range(3 if slug == "aviron" else 2): cv.extra.append((x + dx, y, cl)); cv.extra.append((x + dx, y + 1, cl))
                    else:
                        if ln == 2: heat[(x, y)] = .3 + .7 * (k / 3)
            if mode == 2: cv.extra = []; heat = _heat(cv, [(cv.X(t), cv.Y(2.5 / lanes + .0)) for t in (.1, .25, .4, .55, .7, .9)], 7, None, 1.3)
    return _cells_svg(cv, heat, mk, slug in ("escalade",))

# ---------------------------------------------------------------- graphiques de données
def _cols(r, cats, n, rng, pre, labels=None):
    ba = [r.randint(*rng) for _ in range(n)]; bb = [r.randint(*rng) for _ in range(n)]; mx = max(ba + bb + [1]); NC = 36; o = ""
    for i in range(n):
        lab = labels[i] if labels else f"{pre}{i + 1}"
        ka = max(0, round(ba[i] / mx * NC)); kb = max(0, round(bb[i] / mx * NC))
        o += (f'<div class="pxr two"><span class="cap">{_h.escape(str(lab))}</span><div><div class="pxb" style="grid-template-columns:repeat({NC},1fr);max-width:560px">' +
              "".join(f'<i class="{"gA" if q < ka else "gE"}" style="--d:{i * 60 + q * 10}ms"></i>' for q in range(NC)) +
              f'</div><div class="pxb" style="grid-template-columns:repeat({NC},1fr);max-width:560px">' +
              "".join(f'<i class="{"gB" if q < kb else "gE"}" style="--d:{i * 60 + q * 10 + 30}ms"></i>' for q in range(NC)) + f'</div></div><b>{ba[i]}<i>–</i>{bb[i]}</b></div>')
    return f'<div class="gr-grid">{o}</div>'

def _delta(r, n, labels=None):
    RW = 5; P = 9 if n > 8 else 12; W, H = n * P + 4, 2 * RW * P + (24 if labels else 6); o = []; v = 0; mid = RW * P + 1
    for i in range(n):
        v = v * .75 + r.uniform(-3.4, 3.4); k = max(-RW, min(RW, round(v)))
        for row in range(RW):
            o.append(f'<rect class="px {"gA" if (k > 0 and row < k) else "gE"}" style="--d:{i * 30}ms" x="{i * P + 2 + P * .2:.1f}" y="{(RW - 1 - row) * P + 1 + P * .2:.1f}" width="{P * .55:.1f}" height="{P * .55:.1f}"/>')
            o.append(f'<rect class="px {"gB" if (k < 0 and row < -k) else "gE"}" style="--d:{i * 30}ms" x="{i * P + 2 + P * .2:.1f}" y="{mid + row * P + 2 + P * .2:.1f}" width="{P * .55:.1f}" height="{P * .55:.1f}"/>')
        if labels: o.append(f'<text x="{i * P + P / 2 + 2}" y="{H - 6}" class="gt" text-anchor="middle">{labels[i]}</text>')
    return pack(f'<svg viewBox="0 0 {W} {H}" class="gr-per" style="width:min(100%,{W * 1.7:.0f}px)">{"".join(o)}</svg>')

def _grid(r, rows, nc):
    o = ""
    for k, lab in enumerate(rows):
        p = r.uniform(.35, .65); cells = []; a = b = 0
        for q in range(nc):
            x = r.random()
            if x < p: cells.append("gA"); a += 1
            elif x < p + (1 - p) * .85: cells.append("gB"); b += 1
            else: cells.append("gE")
        o += (f'<div class="pxr"><span class="cap">{_h.escape(lab)}</span><div class="pxb" style="grid-template-columns:repeat({nc},1fr);max-width:{min(520, 17 * nc)}px">' +
              "".join(f'<i class="{c}" style="--d:{k * 60 + q * 14}ms"></i>' for q, c in enumerate(cells)) + f'</div><b>{a}<i>–</i>{b}</b></div>')
    return f'<div class="gr-grid">{o}</div>'

def _stints(r, rows, nseg):
    TOT = 44; o = ""; names = ["Tendres", "Médiums", "Durs"] if nseg == 3 else []
    for k, lab in enumerate(rows):
        cuts = sorted(r.sample(range(10, TOT - 8), nseg - 1)); bounds = [0] + cuts + [TOT]; cl = r.sample(["s1", "s2", "s3"], 3)
        cells = ""
        for si in range(nseg):
            for q in range(bounds[si], bounds[si + 1]): cells += f'<i class="{cl[si % 3]}" style="--d:{k * 60 + q * 10}ms"></i>'
        o += f'<div class="pxr"><span class="cap">{_h.escape(lab)}</span><div class="pxb" style="grid-template-columns:repeat({TOT},1fr);max-width:520px">{cells}</div><b></b></div>'
    leg = '<div class="lg cap"><span><i class="s1"></i>Zone haute</span><span><i class="s2"></i>Zone moyenne</span><span><i class="s3"></i>Zone basse</span></div>'
    return f'<div class="gr-grid">{o}</div>{leg}'

def chart(spec, r, leg):
    k = spec[0]
    if k == "cols":
        _, title, pre, n, rng = spec[:5]; labels = spec[5] if len(spec) > 5 else None
        return title, _cols(r, None, n, rng, pre, labels) + leg
    if k == "delta":
        labels = spec[3] if len(spec) > 3 else None
        return spec[1], _delta(r, spec[2], labels) + '<div class="lg cap"><span class="mute">Au-dessus : orange devant · en dessous : noir devant</span></div>'
    if k == "grid": return spec[1], _grid(r, spec[2], spec[3]) + leg
    if k == "stints": return spec[1], _stints(r, spec[2], spec[3])

def parts(slug, r, leg, tt=None):
    """(gauche haut, droite haut, gauche bas, droite bas) -> tuples (titre, html)"""
    sp = SPEC[slug]
    c = chart(sp["c"], r, leg); d = chart(sp["d"], r, leg)
    return (sp["t1"], surface(slug, r, 1) + leg), (sp["t2"], surface(slug, r, 2) + '<div class="lg cap"><span class="mute">Faible</span><i class="gradbar"></i><span class="mute">Intense</span></div>'), c, d
