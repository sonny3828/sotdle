import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.fandom.com/',
    'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
}

urls = [
    ("Cannonball", "https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/f/fa/Cannonball.png/revision/latest"),
    ("Chainshot", "https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/f/fc/Chainshot.png/revision/latest"),
    ("Firebomb", "https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/b/b0/Firebomb.png/revision/latest"),
    ("Blunderbomb", "https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/1/1b/Blunderbomb.png/revision/latest"),
    ("Bone_Caller", "https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/8/82/Bone_Caller.png/revision/latest")
]

for name, url in urls:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = resp.read()
        im = Image.open(io.BytesIO(data))
        print(f"{name:15s}: size={im.size}, mode={im.mode}")
        if im.mode == 'RGBA':
            print(f"  Alpha bbox: {im.split()[3].getbbox()}")
    except Exception as e:
        print(f"Failed {name}: {e}")
