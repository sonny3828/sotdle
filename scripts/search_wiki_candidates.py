import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

candidates = [
    "Pineapple_icon", "Pineapple_Item", "Pineapple_raw", "Pineapple_whole", "Pineapple", "Pineapples",
    "Meat_Chicken", "Meat_Pork", "Meat_Snake", "Meat_Shark", "Meat_Megalodon", "Meat_Kraken",
    "Cooked_Chicken", "Cooked_Pork", "Cooked_Snake", "Cooked_Shark", "Cooked_Megalodon", "Cooked_Kraken",
    "Chicken_Piece", "Pork_Piece", "Snake_Piece", "Shark_Piece",
    "Cannonball_small", "Iron_Cannonball", "Normal_Cannonball", "Regular_Cannonball"
]

for c in candidates:
    for ext in [".png", ".webp"]:
        url = f"https://seaofthieves.wiki.gg/images/{c}{ext}"
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=3) as resp:
                data = resp.read()
            im = Image.open(io.BytesIO(data))
            print(f"FOUND: {c}{ext} -> size={im.size}, mode={im.mode}")
        except Exception:
            pass
