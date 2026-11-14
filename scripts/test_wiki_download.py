import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
    'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

urls = [
    "https://seaofthieves.wiki.gg/images/Cannonball.png",
    "https://seaofthieves.wiki.gg/images/Chainshot.png",
    "https://seaofthieves.wiki.gg/images/Blunderbomb.png",
    "https://seaofthieves.wiki.gg/images/Firebomb.png",
    "https://seaofthieves.wiki.gg/images/Banana.png",
    "https://seaofthieves.wiki.gg/images/Pineapple.png",
    "https://seaofthieves.wiki.gg/images/Coconut.png",
    "https://seaofthieves.wiki.gg/images/Pomegranate.png",
    "https://seaofthieves.wiki.gg/images/Mango.png",
    "https://seaofthieves.wiki.gg/images/Grubs.png",
    "https://seaofthieves.wiki.gg/images/Leeches.png",
    "https://seaofthieves.wiki.gg/images/Earthworms.png",
    "https://seaofthieves.wiki.gg/images/Raw_Chicken.png",
    "https://seaofthieves.wiki.gg/images/Bone_Caller.png",
]

for url in urls:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=8) as resp:
            data = resp.read()
            img = Image.open(io.BytesIO(data))
            print(f"SUCCESS: {url} -> {img.size}, mode={img.mode}")
    except Exception as e:
        print(f"FAILED {url}: {e}")
