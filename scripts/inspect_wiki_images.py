import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

# Let's search wiki pages for correct file names
def search_wiki_image_names():
    test_names = [
        "Pineapple", "Pineapple_icon", "Pineapple_01",
        "Raw_Chicken", "Chicken_meat", "Raw_Pork", "Pork_meat", "Raw_Snake",
        "Raw_Shark", "Raw_Megalodon", "Raw_Kraken",
        "Chainshot", "Firebomb", "Bone_Caller",
        "Horn_of_Fair_Winds", "Horn_of_Fair_Winds_icon"
    ]
    for name in test_names:
        for ext in [".png", ".webp"]:
            url = f"https://seaofthieves.wiki.gg/images/{name}{ext}"
            try:
                req = urllib.request.Request(url, headers=headers)
                with urllib.request.urlopen(req, timeout=5) as resp:
                    data = resp.read()
                    im = Image.open(io.BytesIO(data))
                    print(f"FOUND: {name}{ext} -> size={im.size}, mode={im.mode}")
            except Exception:
                pass

search_wiki_image_names()
