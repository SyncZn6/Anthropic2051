"""Copie la dernière version de Stanza (anthropic_build/stanza_v3/) dans le site : stanza/index.html.
Le fichier d'origine n'est jamais modifié ; la copie reçoit seulement un lien « ← Anthropic Build » vers le site."""
import os, shutil, re
SRC = "/mnt/project-files/anthropic_build/stanza_v3"
DST = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "stanza")
os.makedirs(DST, exist_ok=True)
for f in os.listdir(SRC):
    if f.startswith("ab-icon"): shutil.copy(os.path.join(SRC, f), DST)
h = open(os.path.join(SRC, "index.html"), encoding="utf-8").read()
back = ('<a id="siteBack" href="../filiales/build.html">← Anthropic Build</a>'
        '<style>#siteBack{position:fixed;right:16px;bottom:16px;z-index:99999;font:300 11px/1 var(--mono,monospace);letter-spacing:.06em;'
        'text-transform:uppercase;text-decoration:none;color:#fff;background:#111;border:1px solid #111;padding:10px 14px;border-radius:0;transition:background .2s,border-color .2s}'
        '#siteBack:hover{background:#FF6D05;border-color:#FF6D05}</style>')
# favicon : celui du site (astérisque orange), pas celui de l'app d'origine
h = re.sub(r'<link rel="(?:icon|apple-touch-icon)"[^>]*>\s*', '', h)
h = h.replace("</head>", '<link rel="icon" type="image/svg+xml" href="../assets/favicon.svg?v=2"><link rel="icon" type="image/png" sizes="32x32" href="../assets/favicon-32.png?v=2"><link rel="shortcut icon" href="../assets/favicon.ico?v=2"><link rel="apple-touch-icon" href="../assets/apple-touch-icon.png?v=2"></head>', 1)
h = h.replace("</body>", back + "</body>", 1)
open(os.path.join(DST, "index.html"), "w", encoding="utf-8").write(h)
print("stanza ->", DST)
