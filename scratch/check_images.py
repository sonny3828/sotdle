import os
from PIL import Image

loot_dir = 'images/loot'
files = [
    'boulet-de-canon.png',
    'boulet-chaine.png',
    'bombe-incendiaire.png',
    'bombe-a-dispersion.png',
    'invocateur-de-squelettes.webp',
    'ananas.png',
    'morceau-de-poulet.png',
    'grenade-fruit.png',
    'mangue.png',
    'banane.png',
    'noix-de-coco.png'
]

for f in files:
    p = os.path.join(loot_dir, f)
    if os.path.exists(p):
        try:
            im = Image.open(p)
            print(f"{f}: {im.size}, mode={im.mode}, format={im.format}")
        except Exception as e:
            print(f"{f}: error {e}")
    else:
        print(f"{f}: NOT FOUND")

