import json
import urllib.request
import os
from PIL import Image
import io

with open('scripts/sotfr_tresors.json', 'r', encoding='utf-8') as f:
    sotfr = json.load(f)

by_slug = {it['slug']: it for it in sotfr}
headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

slugs = [
    "prime-de-la-mort",
    "caisse-de-mineraux-extraordinaires",
    "rubis-de-sirene",
    "souffle-de-la-mer-rubis",
    "baril-de-poudre-de-place-forte",
    "talisman-de-grande-fortune",
    "reliquaire-prospere-du-collectionneur",
    "defense-de-sanglier-immaculee",
    "cle-de-cache-en-or",
    "dent-effroyable-de-megalodon",
    "urne-de-maitre-de-la-faucheuse",
    "oeil-de-kraken-monstrueux"
]

for s in slugs:
    w_p = f"images/loot/{s}.webp"
    p_p = f"images/loot/{s}.png"
    if not (os.path.exists(w_p) or os.path.exists(p_p)):
        if s in by_slug and by_slug[s].get('img_url'):
            url = by_slug[s]['img_url']
            try:
                req = urllib.request.Request(url, headers=headers)
                with urllib.request.urlopen(req, timeout=10) as resp:
                    data = resp.read()
                im = Image.open(io.BytesIO(data)).convert('RGBA')
                im.save(w_p, 'WEBP', quality=88)
                im.save(p_p, 'PNG', optimize=True)
                print(f"DOWNLOADED: {s} ({im.size})")
            except Exception as e:
                print(f"FAILED {s}: {e}")
        else:
            print(f"NOT FOUND IN SOTFR: {s}")
    else:
        print(f"ALREADY LOCAL: {s}")
