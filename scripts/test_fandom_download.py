import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
}

urls = [
    ("Cannonball", "https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/f/fa/Cannonball.png/revision/latest"),
    ("Chainshot", "https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/f/fc/Chainshot.png/revision/latest"),
    ("Firebomb", "https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/b/b0/Firebomb.png/revision/latest"),
]

for name, url in urls:
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = resp.read()
    im = Image.open(io.BytesIO(data))
    print(f"{name}: size={im.size}, mode={im.mode}")
