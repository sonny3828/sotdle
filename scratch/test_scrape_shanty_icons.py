import urllib.request
import json
import os
import re
from PIL import Image
import io

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

url = 'https://seaofthieves.wiki.gg/api.php?action=parse&page=Shanties&prop=text&format=json'
req = urllib.request.Request(url, headers=HEADERS)
with urllib.request.urlopen(req, timeout=15) as resp:
    data = json.loads(resp.read().decode('utf-8'))

html = data['parse']['text']['*']
from bs4 import BeautifulSoup
soup = BeautifulSoup(html, 'html.parser')
table = soup.find_all('table')[1]

out_dir = os.path.join("assets", "shanties", "icons")
os.makedirs(out_dir, exist_ok=True)

shanties = []
for r in table.find_all('tr')[1:]:
    ths = [th.get_text().strip() for th in r.find_all('th')]
    tds = [td.get_text().strip() for td in r.find_all('td')]
    img = r.find('img')
    img_src = img['src'] if img else ''
    name = ths[1] if len(ths) > 1 else ''
    source = tds[0] if len(tds) > 0 else 'Default item'
    requires = tds[1] if len(tds) > 1 else 'n/a'
    
    # Original image URL
    orig_match = re.search(r'/thumb/([^/]+)/', img_src)
    file_name = orig_match.group(1) if orig_match else os.path.basename(img_src)
    highres_url = f"https://seaofthieves.wiki.gg/images/{file_name}"
    
    slug = re.sub(r'[^a-z0-9]+', '_', name.lower()).strip('_')
    
    shanties.append({
        'name': name,
        'slug': slug,
        'source': source,
        'requires': requires,
        'file_name': file_name,
        'highres_url': highres_url
    })

print(f"Scraped {len(shanties)} shanties from wiki.gg:")
for s in shanties:
    icon_path = os.path.join(out_dir, f"{s['slug']}.webp")
    if not os.path.exists(icon_path):
        try:
            req_img = urllib.request.Request(s['highres_url'], headers=HEADERS)
            with urllib.request.urlopen(req_img, timeout=15) as r_img:
                raw = r_img.read()
            im = Image.open(io.BytesIO(raw)).convert("RGBA")
            im.resize((128, 128), Image.Resampling.LANCZOS).save(icon_path, "WEBP", quality=90)
            print(f"  Downloaded & converted {s['name']} -> {icon_path}")
        except Exception as e:
            print(f"  Error downloading {s['name']}: {e}")
    else:
        print(f"  Already exists: {icon_path}")

