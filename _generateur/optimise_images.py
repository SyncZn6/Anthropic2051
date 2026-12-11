# -*- coding: utf-8 -*-
"""Allège les images de la partie Sports : logos en PNG palette (max 360 px) ; les photos sont en WebP."""
import glob, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "img", "sports")
for f in glob.glob(os.path.join(R, "logos", "*.png")):
    o = os.path.getsize(f)
    try: im = Image.open(f)
    except Exception: continue
    if im.mode == "P" and max(im.size) <= 360: continue
    im = im.convert("RGBA")
    if max(im.size) > 360: im.thumbnail((360, 360), Image.LANCZOS)
    q = im.quantize(256, method=Image.FASTOCTREE, dither=Image.NONE); q.save(f + ".tmp", "PNG", optimize=True)
    if os.path.getsize(f + ".tmp") < o: os.replace(f + ".tmp", f)
    else: os.remove(f + ".tmp")
