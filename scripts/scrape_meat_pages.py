import urllib.request
import re

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

meat_pages = ["Chicken_(meat)", "Pork_(meat)", "Snake_(meat)", "Shark_(meat)", "Megalodon_(meat)", "Kraken_(meat)"]

for mp in meat_pages:
    url = f"https://seaofthieves.wiki.gg/wiki/{mp}"
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
        imgs = re.findall(r'https://seaofthieves\.wiki\.gg/images/[^\s\"\'<>]+', html)
        print(f"=== {mp} ===")
        for img in set(imgs):
            if any(ext in img for ext in ['.png', '.webp']) and not any(skip in img for skip in ['Site-logo', 'Site-favicon', 'Network', 'Ach_']):
                print(f"  {img}")
    except Exception as e:
        print(f"ERROR on {mp}: {e}")
