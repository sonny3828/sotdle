import urllib.request
import re

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

url = "https://seaofthieves.wiki.gg/wiki/Meat"
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

# find all /images/ links
imgs = re.findall(r'https://seaofthieves\.wiki\.gg/images/[^\s\"\'<>]+', html)
for img in sorted(set(imgs)):
    if any(ext in img for ext in ['.png', '.webp']):
        print(img)
