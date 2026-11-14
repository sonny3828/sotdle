import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

urls = [
    ("Banana", "https://seaofthieves.wiki.gg/images/Banana.png"),
    ("Coconut", "https://seaofthieves.wiki.gg/images/Coconut.png"),
    ("Mango", "https://seaofthieves.wiki.gg/images/Mango.png"),
    ("Pomegranate", "https://seaofthieves.wiki.gg/images/Pomegranate.png"),
    ("Grubs", "https://seaofthieves.wiki.gg/images/Grubs.png"),
    ("Leeches", "https://seaofthieves.wiki.gg/images/Leeches.png"),
    ("Earthworms", "https://seaofthieves.wiki.gg/images/Earthworms.png"),
]

for name, url in urls:
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = resp.read()
    im = Image.open(io.BytesIO(data))
    print(f"{name:15s}: size={im.size}, mode={im.mode}")
    if im.mode == 'RGBA':
        a = im.split()[3]
        zero_count = sum(1 for val in a.getdata() if val == 0)
        print(f"  alpha bbox={a.getbbox()}, transparent={zero_count/len(a.getdata())*100:.1f}%")
