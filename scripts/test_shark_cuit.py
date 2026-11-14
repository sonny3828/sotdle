import urllib.request
import io
from PIL import Image

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
url = "https://sotfr.net/wp-content/uploads/2021/11/Shark-cuit.png"

try:
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = resp.read()
    im = Image.open(io.BytesIO(data))
    print(f"Shark-cuit: size={im.size}, mode={im.mode}")
    if im.mode == 'RGBA':
        print("Has alpha!")
        a = im.split()[3]
        print(f"Bbox: {a.getbbox()}")
except Exception as e:
    print(e)
