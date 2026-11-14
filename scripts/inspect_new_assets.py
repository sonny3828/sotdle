import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

def inspect_img(name, url):
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = resp.read()
        im = Image.open(io.BytesIO(data))
        print(f"{name:20s}: size={im.size}, mode={im.mode}")
        return im
    except Exception as e:
        print(f"Error {name}: {e}")
        return None

im_cb = inspect_img("Cannonball", "https://seaofthieves.wiki.gg/images/Cannonball.png")
im_cs = inspect_img("Chainshot", "https://seaofthieves.wiki.gg/images/Chainshot.png")
im_fb = inspect_img("Firebomb", "https://seaofthieves.wiki.gg/images/Firebomb.png")
im_bc = inspect_img("Bone_Caller", "https://seaofthieves.wiki.gg/images/Bone_Caller.png")
im_pa = inspect_img("Pineapple", "https://seaofthieves.wiki.gg/images/Pineapple_inventory_panel.png")
im_ch = inspect_img("Chicken", "https://seaofthieves.wiki.gg/images/Chicken_%28meat%29_inventory_panel.png")
