import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

items = [
    ("Cannonball", "https://seaofthieves.wiki.gg/images/Cannonball.png?9d03f1"),
    ("Chainshot", "https://seaofthieves.wiki.gg/images/Chainshot.png?c90c00"),
    ("Firebomb", "https://seaofthieves.wiki.gg/images/Firebomb.png?8e73c5"),
    ("Bone_Caller", "https://seaofthieves.wiki.gg/images/Bone_Caller.png?42f053")
]

for name, url in items:
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = resp.read()
    im = Image.open(io.BytesIO(data))
    print(f"{name}: size={im.size}, mode={im.mode}")
    # Inspect top-left 10x10 pixels
    colors = [im.getpixel((x, y)) for x in range(5) for y in range(5)]
    print(f"  Sample corner pixels: {colors[:5]}")
