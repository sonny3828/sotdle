import urllib.request
import io
import os
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

os.makedirs('images/loot', exist_ok=True)
os.makedirs('images/silhouettes', exist_ok=True)

# 1. Download and save direct transparent assets
direct_assets = [
    ("bombe-a-dispersion", "https://seaofthieves.wiki.gg/images/Blunderbomb.png"),
    ("banane", "https://seaofthieves.wiki.gg/images/Banana.png"),
    ("noix-de-coco", "https://seaofthieves.wiki.gg/images/Coconut.png"),
    ("grenade-fruit", "https://seaofthieves.wiki.gg/images/Pomegranate.png"),
    ("mangue", "https://seaofthieves.wiki.gg/images/Mango.png"),
    ("asticots", "https://seaofthieves.wiki.gg/images/Grubs.png"),
    ("vers-de-terre", "https://seaofthieves.wiki.gg/images/Earthworms.png"),
    ("sangsues", "https://seaofthieves.wiki.gg/images/Leeches.png"),
]

print("=== DOWNLOADING DIRECT TRANSPARENT ASSETS ===")
for slug, url in direct_assets:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = resp.read()
        im = Image.open(io.BytesIO(data)).convert('RGBA')
        im.save(f"images/loot/{slug}.webp", 'WEBP', quality=88)
        im.save(f"images/loot/{slug}.png", 'PNG', optimize=True)
        print(f"SAVED: {slug} ({im.size})")
    except Exception as e:
        print(f"FAILED {slug}: {e}")

# 2. Process and isolate inventory radial items (clean chroma-cutout)
isolated_items = [
    ("boulet-de-canon", "https://seaofthieves.wiki.gg/images/Cannonball.png"),
    ("boulet-chaine", "https://seaofthieves.wiki.gg/images/Chainshot.png"),
    ("bombe-incendiaire", "https://seaofthieves.wiki.gg/images/Firebomb.png"),
    ("invocateur-de-squelettes", "https://seaofthieves.wiki.gg/images/Bone_Caller.png"),
    ("ananas", "https://seaofthieves.wiki.gg/images/Pineapple_inventory_panel.png"),
    ("morceau-de-poulet", "https://seaofthieves.wiki.gg/images/Chicken_%28meat%29_inventory_panel.png"),
]

print("\n=== PROCESSING ISOLATED PANEL ASSETS ===")
for slug, url in isolated_items:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = resp.read()
        im = Image.open(io.BytesIO(data)).convert('RGB')
        w, h = im.size
        cx, cy = w // 2, h // 2
        
        out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        p_in = im.load()
        p_out = out.load()
        
        for y in range(h):
            for x in range(w):
                r, g, b = p_in[x, y]
                is_teal_bg = (b > r + 10 and g > r) or (g > 60 and b > 75 and r < 65)
                dist_sq = (x - cx)**2 + (y - cy)**2
                is_outside = dist_sq > (w * 0.46)**2
                if is_teal_bg or is_outside:
                    p_out[x, y] = (r, g, b, 0)
                else:
                    p_out[x, y] = (r, g, b, 255)
                    
        a = out.split()[3]
        bbox = a.getbbox()
        if bbox:
            cropped = out.crop(bbox)
            cropped.save(f"images/loot/{slug}.webp", 'WEBP', quality=88)
            cropped.save(f"images/loot/{slug}.png", 'PNG', optimize=True)
            print(f"SAVED: {slug} -> cropped {cropped.size}")
    except Exception as e:
        print(f"FAILED {slug}: {e}")
