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

im = Image.open(io.BytesIO(data))
print(f"Chainshot: {im.size}")

# Let's save a crop or inspect color range
# What are the colors outside the chainshot?
# In Chainshot, the background is the inventory disk.
# Let's check pixel values across a horizontal line y = 100
colors_y100 = [im.getpixel((x, 100)) for x in range(0, im.width, 30)]
print("Colors along y=100:", colors_y100)

# Colors in center (where chain or iron is):
colors_center = [im.getpixel((im.width//2, y)) for y in range(0, im.height, 50)]
print("Colors along vertical center:", colors_center)
