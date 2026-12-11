# Télécharge les logos (Wikipédia) et drapeaux (flagcdn) des clubs, pays et épreuves ; écrit assets/img/sports/logos/manifest.json
import os, json, re, time, urllib.request, urllib.parse
from sports_entities import *
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "img", "sports", "logos"); os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "SchoolExerciseSite/1.0 (fictional student project)"}
def get(url, binary=False):
    for k in range(5):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=25) as r: d = r.read()
            return d if binary else json.loads(d)
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(4 + 4 * k); continue
            raise
    raise Exception("429")
def key(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
man = {}
DONE_NONE = set()
mp = os.path.join(OUT, "manifest.json")
if os.path.exists(mp): man = json.load(open(mp))
def logo(title):
    k = "w-" + key(title)
    if k in man and man[k] is not None: return man[k]
    if k in man and man[k] is None and k in DONE_NONE: return None
    try:
        j = get("https://en.wikipedia.org/api/rest_v1/page/summary/" + urllib.parse.quote(title.replace(" ", "_")))
        src = (j.get("thumbnail") or {}).get("source", "")
        low = src.lower()
        if not src or not re.search(r"logo|crest|badge|emblem|seal|\.svg", low): man[k] = None; DONE_NONE.add(k); return None
        src = re.sub(r"/\d+px-", "/500px-", src)
        fn = k + ".png"; open(os.path.join(OUT, fn), "wb").write(get(src, True)); man[k] = fn; time.sleep(1.1); return fn
    except Exception as e:
        print("  x", title, str(e)[:60]); return None
def flag(cc):
    k = "f-" + cc
    if k in man and man[k]: return man[k]
    try:
        fn = k + ".png"; open(os.path.join(OUT, fn), "wb").write(get(f"https://flagcdn.com/w640/{cc}.png", True)); man[k] = fn; return fn
    except Exception as e:
        print("  x flag", cc); man[k] = None; return None
def logos(w):
    for t in (w or "").split("|"):
        r = logo(t)
        if r: return r
def ent(e):
    n, w, cc = e
    f = logos(w) if w else None
    return f or (flag(cc) if cc else None)
for s, L in list(CLUBS.items()) + list(NATIONS.items()):
    print(s, [bool(ent(e)) for e in L])
for s, d in EVENTS.items():
    for _, _, cc, _ in d["ev"]: flag(cc)
    print(s, "events", [bool((logos(w) if w else None) or flag(cc)) for _, w, cc, _ in d["ev"]], "pool", [bool(ent(e)) for e in d["pool"]])
json.dump(man, open(mp, "w"), indent=1)
