import urllib.request
import re

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

for page in ["File:Chainshot.png", "File:Firebomb.png", "File:Cannonball.png"]:
    url = f"https://seaofthieves.wiki.gg/wiki/{page}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as resp:
        html = resp.read().decode('utf-8', errors='ignore')
    # find file links
    links = re.findall(r'href=[\"\'](/images/[^\"\']+)[\"\']', html)
    print(f"=== {page} ===")
    for l in set(links):
        print(f"  https://seaofthieves.wiki.gg{l}")
