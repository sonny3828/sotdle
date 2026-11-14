import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

url = "https://seaofthieves.wiki.gg/images/Cannonball.png"
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    data = resp.read()

im = Image.open(io.BytesIO(data))
w, h = im.size
cx, cy = w // 2, h // 2

# Check horizontal line through center
h_line = [im.getpixel((x, cy)) for x in range(0, w, 20)]
print("Center horizontal line sample colors:")
for i, c in enumerate(h_line):
    x = i * 20
    print(f"x={x:4d}: {c}")
