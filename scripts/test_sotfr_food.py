import urllib.request
from PIL import Image
import io

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

base_urls = [
    "https://sotfr.net/wp-content/uploads/2021/11/",
    "https://sotfr.net/wp-content/uploads/2021/09/",
    "https://sotfr.net/wp-content/uploads/2022/01/",
    "https://sotfr.net/wp-content/uploads/2022/04/",
    "https://sotfr.net/wp-content/uploads/2025/07/",
]

names = [
    "Shark-cuit", "Chicken-cuit", "Pork-cuit", "Snake-cuit", "Kraken-cuit", "Megalodon-cuit",
    "Shark-cru", "Chicken-cru", "Pork-cru", "Snake-cru", "Kraken-cru", "Megalodon-cru",
    "Poulet-cuit", "Porc-cuit", "Serpent-cuit", "Requin-cuit",
    "Boulet", "Boulet-chaine", "Boulet-canon", "Boulet-incendiaire", "Bombe-incendiaire", "Boulet-chaine-cuit",
    "Chaine", "Chainshot", "Firebomb", "Blunderbomb",
    "Ananas", "Pineapple", "Banane", "Banana"
]

found = []
for base in base_urls:
    for name in names:
        for ext in [".png", ".webp"]:
            url = f"{base}{name}{ext}"
            try:
                req = urllib.request.Request(url, headers=headers)
                with urllib.request.urlopen(req, timeout=3) as resp:
                    data = resp.read()
                im = Image.open(io.BytesIO(data))
                print(f"FOUND: {url} -> {im.size}, mode={im.mode}")
                found.append((url, im.size, im.mode))
            except Exception:
                pass

print(f"\nTotal found on sotfr: {len(found)}")
