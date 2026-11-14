import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

candidates = [
    "Cannonball_icon", "Cannonball_inventory_panel", "Cannonball_symbol", "Cannonball_HUD",
    "Chainshot_icon", "Chainshot_inventory_panel", "Chainshot_HUD",
    "Firebomb_icon", "Firebomb_inventory_panel", "Firebomb_HUD",
    "Bone_Caller_icon", "Bone_Caller_inventory_panel", "Bone_Caller_HUD",
    "Blunderbomb_icon", "Blunderbomb_inventory_panel"
]

for c in candidates:
    for ext in [".png", ".webp"]:
        url = f"https://seaofthieves.wiki.gg/images/{c}{ext}"
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=4) as resp:
                data = resp.read()
            im = Image.open(io.BytesIO(data))
            print(f"FOUND: {c}{ext} -> size={im.size}, mode={im.mode}")
        except Exception:
            pass
