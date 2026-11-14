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

# Let's see the corner color
bg_r, bg_g, bg_b = im.getpixel((10, 10))
print(f"Corner background color: ({bg_r}, {bg_g}, {bg_b})")

# Let's inspect the mask if we measure distance from background color
rgba = im.convert('RGBA')
datas = rgba.getdata()
new_data = []

# Flood fill from corners or color distance
# Let's see color difference in corners vs subject
# In Chainshot, the chain is bright highlight or dark iron, but the background has a smooth gradient.
# Let's see how much contrast there is:
diffs = [abs(p[0]-bg_r) + abs(p[1]-bg_g) + abs(p[2]-bg_b) for p in datas]
print("Max diff:", max(diffs), "Min diff:", min(diffs))
