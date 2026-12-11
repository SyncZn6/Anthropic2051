"""Vignettes de « Mes espaces personnels » : même traitement que les photos de sports (grille de 8 colonnes dessinée dans l'image + quelques cases floutées / teintées).
Entrée : assets/img/<filiale>.jpg  ->  sortie : assets/img/pf/<filiale>.jpg (16:10, 1600 x 1000, cases de 200 px comme les photos de sports). À relancer si une photo de filiale change."""
import os, random
from PIL import Image, ImageFilter, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets/img/pf"); os.makedirs(OUT, exist_ok=True)
W, H, C = 1600, 1000, 200
for k in ["villa", "energy", "sports", "engineering", "space", "bank", "mobility", "health"]:
    im = Image.open(os.path.join(ROOT, f"assets/img/{k}.jpg")).convert("RGB")
    w, h = im.size; t = W / H
    if w / h > t: nw = int(h * t); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else: nh = int(w / t); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im = im.resize((W, H), Image.LANCZOS)
    rnd = random.Random(k)
    big = im.filter(ImageFilter.GaussianBlur(26))
    cells = [(x, y) for x in range(8) for y in range(5) if not (y == 2 and x in (2, 3, 4, 5))]  # le centre reste net : le logo y est posé
    for (x, y) in rnd.sample(cells, 9):
        box = (x * C, y * C, (x + 1) * C, (y + 1) * C)
        piece = big.crop(box)
        tint = rnd.choice([(255, 255, 255, 22), (0, 0, 0, 34), (255, 255, 255, 0), (255, 214, 170, 26)])
        piece = Image.alpha_composite(piece.convert("RGBA"), Image.new("RGBA", piece.size, tint)).convert("RGB")
        im.paste(piece, box)
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for i in range(1, 8): d.line([(i * C, 0), (i * C, H)], fill=(255, 255, 255, 70), width=1)
    for j in range(1, 5): d.line([(0, j * C), (W, j * C)], fill=(255, 255, 255, 70), width=1)
    im = Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB")
    im.save(os.path.join(OUT, f"{k}.jpg"), quality=80, optimize=True, progressive=True)
    print(k, os.path.getsize(os.path.join(OUT, f"{k}.jpg")) // 1024, "Ko")
