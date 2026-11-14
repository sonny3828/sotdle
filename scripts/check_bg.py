import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

items = [
    ("Chainshot", "https://seaofthieves.wiki.gg/images/Chainshot.png"),
    ("Firebomb", "https://seaofthieves.wiki.gg/images/Firebomb.png"),
    ("Pineapple_in_hand", "https://seaofthieves.wiki.gg/images/Pineapple_in_hand.png"),
]

for name, url in items:
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = resp.read()
    im = Image.open(io.BytesIO(data))
    print(f"\n=== {name} ({im.size}) ===")
    print("Corners:", im.getpixel((0,0)), im.getpixel((im.width-1, 0)), im.getpixel((0, im.height-1)), im.getpixel((im.width-1, im.height-1)))
    # Check top row
    top_row = [im.getpixel((x, 0)) for x in range(0, im.width, im.width//10)]
    print("Top row samples:", top_row)
