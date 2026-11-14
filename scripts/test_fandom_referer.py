import urllib.request
from PIL import Image
import io

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.fandom.com/',
    'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
}

url = "https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/f/fb/Pineapple.png/revision/latest?cb=20200602211027"

try:
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = resp.read()
    im = Image.open(io.BytesIO(data))
    print(f"SUCCESS! Pineapple: {im.size}, mode={im.mode}")
    if im.mode == 'RGBA':
        print(f"  Alpha bbox: {im.split()[3].getbbox()}")
except Exception as e:
    print(f"Failed: {e}")
