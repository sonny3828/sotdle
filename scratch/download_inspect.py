import urllib.request
import io
import os
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

files_to_check = [
    ("Cannonball.png", "https://seaofthieves.wiki.gg/images/Cannonball.png"),
    ("Cannonball_icon.png", "https://seaofthieves.wiki.gg/images/Cannonball_icon.png"),
    ("Chainshot.png", "https://seaofthieves.wiki.gg/images/Chainshot.png"),
    ("Chainshot_icon.png", "https://seaofthieves.wiki.gg/images/Chainshot_icon.png"),
    ("Chainshot_1.png", "https://seaofthieves.wiki.gg/images/Chainshot_1.png"),
    ("Firebomb.png", "https://seaofthieves.wiki.gg/images/Firebomb.png"),
    ("Firebomb_1.png", "https://seaofthieves.wiki.gg/images/Firebomb_1.png"),
    ("Blunderbomb.png", "https://seaofthieves.wiki.gg/images/Blunderbomb.png"),
    ("Blunderbomb_1.png", "https://seaofthieves.wiki.gg/images/Blunderbomb_1.png"),
    ("Bone_Caller.png", "https://seaofthieves.wiki.gg/images/Bone_Caller.png")
]

os.makedirs('scratch/wiki_inspect', exist_ok=True)

for name, url in files_to_check:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = resp.read()
        im = Image.open(io.BytesIO(data))
        print(f"{name:22s} -> size={im.size}, mode={im.mode}")
        im.save(f"scratch/wiki_inspect/{name}")
    except Exception as e:
        print(f"FAILED {name}: {e}")

