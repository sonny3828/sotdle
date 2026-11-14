import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

url = "https://seaofthieves.wiki.gg/images/Chainshot.png"
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    data = resp.read()

im = Image.open(io.BytesIO(data)).convert('RGB')
w, h = im.size

# Let's see pixels at various points around the image
# (x, y) coordinates:
points = [(100, 100), (200, 150), (286, 200), (400, 150), (286, 344), (200, 450), (400, 450)]
for pt in points:
    print(f"Point {pt}: {im.getpixel(pt)}")
