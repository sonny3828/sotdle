import urllib.request
import io
import os
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

consumables = [
    # Boulets & Bombes
    ("boulet-de-canon", "https://seaofthieves.wiki.gg/images/Cannonball.png"),
    ("boulet-chaine", "https://seaofthieves.wiki.gg/images/Chainshot.png"),
    ("bombe-a-dispersion", "https://seaofthieves.wiki.gg/images/Blunderbomb.png"),
    ("bombe-incendiaire", "https://seaofthieves.wiki.gg/images/Firebomb.png"),
    ("invocateur-de-squelettes", "https://seaofthieves.wiki.gg/images/Bone_Caller.png"),
    
    # Fruits
    ("banane", "https://seaofthieves.wiki.gg/images/Banana.png"),
    ("noix-de-coco", "https://seaofthieves.wiki.gg/images/Coconut.png"),
    ("grenade-fruit", "https://seaofthieves.wiki.gg/images/Pomegranate.png"),
    ("mangue", "https://seaofthieves.wiki.gg/images/Mango.png"),
    ("ananas", "https://seaofthieves.wiki.gg/images/Pineapple_inventory_panel.png"),
    
    # Viandes
    ("viande-de-poulet", "https://seaofthieves.wiki.gg/images/Chicken_%28meat%29_inventory_panel.png"),
    ("viande-de-porc", "https://seaofthieves.wiki.gg/images/Pork_inventory_panel.png"),
    ("viande-de-serpent", "https://seaofthieves.wiki.gg/images/Snake_%28meat%29_inventory_panel.png"),
    ("viande-de-requin", "https://seaofthieves.wiki.gg/images/Shark_%28meat%29_inventory_panel.png"),
    ("viande-de-megalodon", "https://seaofthieves.wiki.gg/images/Megalodon_%28meat%29_inventory_panel.png"),
    ("viande-de-kraken", "https://seaofthieves.wiki.gg/images/Kraken_%28meat%29_inventory_panel.png"),

    # Appâts
    ("asticots", "https://seaofthieves.wiki.gg/images/Grubs.png"),
    ("vers-de-terre", "https://seaofthieves.wiki.gg/images/Earthworms.png"),
    ("sangsues", "https://seaofthieves.wiki.gg/images/Leeches.png"),
]

os.makedirs('images/loot', exist_ok=True)

for slug, url in consumables:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = resp.read()
        im = Image.open(io.BytesIO(data))
        print(f"Downloaded {slug:25s} -> size={im.size}, mode={im.mode}")
        
        # If RGB, check if there's black or white background or if it can be converted cleanly to RGBA
        if im.mode != 'RGBA':
            print(f"  Note: {slug} is {im.mode}, checking corners...")
            corners = [im.getpixel((0,0)), im.getpixel((im.width-1, 0)), im.getpixel((0, im.height-1)), im.getpixel((im.width-1, im.height-1))]
            print(f"  Corners: {corners}")
    except Exception as e:
        print(f"FAILED {slug}: {e}")
