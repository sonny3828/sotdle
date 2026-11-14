import urllib.request
import re

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

def get_page_image(page_name):
    url = f"https://seaofthieves.wiki.gg/wiki/{page_name}"
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
        # find all images under /images/
        imgs = re.findall(r'https://seaofthieves\.wiki\.gg/images/[^\s\"\'<>]+', html)
        print(f"=== {page_name} ===")
        for img in set(imgs):
            if any(ext in img for ext in ['.png', '.webp', '.jpg']) and not any(skip in img for skip in ['Site-logo', 'Site-favicon', 'Network', 'Ach_']):
                print(f"  {img}")
    except Exception as e:
        print(f"ERROR on {page_name}: {e}")

pages = [
    "Pineapple", "Cooked_Chicken", "Meat", "Bait", "Fish",
    "Chainshot", "Firebomb", "Blunderbomb", "Bone_Caller",
    "Horn_of_Fair_Winds"
]

for p in pages:
    get_page_image(p)
