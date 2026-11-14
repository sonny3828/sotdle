import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

url = "https://seaofthieves.wiki.gg/images/Pineapple_inventory_panel.png"
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    data = resp.read()

im = Image.open(io.BytesIO(data))
print(f"Pineapple: size={im.size}, mode={im.mode}")
if im.mode == 'RGBA':
    print("Has alpha!")
    _, _, _, a = im.split()
    print("Alpha min/max:", a.getextrema())
else:
    print("Mode is not RGBA, mode=", im.mode)
    # Check corners and borders
    print("Top-left:", im.getpixel((0, 0)))
    print("Center:", im.getpixel((im.width//2, im.height//2)))
