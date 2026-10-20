import urllib.request
import re
import json

headers = {'User-Agent': 'Mozilla/5.0'}

with open('scripts/build_sotfr_mapping.py', 'r', encoding='utf-8') as f:
    text = f.read()

# Load LOOTS mapping from download_and_sync_loots.py
with open('scripts/download_and_sync_loots.py', 'r', encoding='utf-8') as f:
    dl_code = f.read()

import ast
m = re.search(r'MAPPING = (\{.*?\n\})', dl_code, re.DOTALL)
mapping = ast.literal_eval(m.group(1))

print(f"Total items to fetch prices for: {len(mapping)}")

prices = {}
for lid, meta in sorted(mapping.items()):
    slug = meta['slug']
    url = f"https://sotfr.net/tresors/{slug}/"
    val = None
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req) as resp:
            content = resp.read().decode('utf-8')
            m_val = re.search(r'([\d\s]+)\s*(?:<[^>]+>)*\s*Or\s*(?:<[^>]+>)*\s*en moyenne', content, re.I)
            if m_val:
                raw_num = m_val.group(1).replace('\xa0', '').replace(' ', '').strip()
                val = int(raw_num)
    except Exception as e:
        print(f"  Error on {slug}: {e}")
    
    print(f"[{lid}] {slug} -> {val} Or (old was {meta['val']})")
    prices[slug] = val

with open('scripts/sotfr_prices.json', 'w', encoding='utf-8') as f:
    json.dump(prices, f, ensure_ascii=False, indent=2)

print("\nDone fetching sotfr prices!")
