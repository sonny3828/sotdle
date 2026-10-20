import urllib.request
import json
import os
import re
import html

os.makedirs("scripts", exist_ok=True)
os.makedirs("images/loot", exist_ok=True)

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

all_items = []
page = 1
while True:
    url = f"https://sotfr.net/wp-json/wp/v2/tresors?per_page=100&page={page}&_embed=wp:featuredmedia"
    print(f"Fetching page {page}...")
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            if not data:
                break
            for item in data:
                title = html.unescape(item['title']['rendered']).strip()
                slug = item['slug']
                img_url = None
                if '_embedded' in item and 'wp:featuredmedia' in item['_embedded']:
                    media_list = item['_embedded']['wp:featuredmedia']
                    if media_list and len(media_list) > 0 and 'source_url' in media_list[0]:
                        img_url = media_list[0]['source_url']
                all_items.append({
                    'id': item['id'],
                    'title': title,
                    'slug': slug,
                    'img_url': img_url
                })
            print(f"Page {page} done, total items so far: {len(all_items)}")
            page += 1
    except urllib.error.HTTPError as e:
        if e.code == 400: # past last page
            break
        print(f"HTTP Error {e.code} on page {page}")
        break
    except Exception as e:
        print(f"Error on page {page}: {e}")
        break

print(f"Successfully fetched {len(all_items)} total items from sotfr.net!")

with open("scripts/sotfr_tresors.json", "w", encoding="utf-8") as f:
    json.dump(all_items, f, ensure_ascii=False, indent=2)

print("Saved database to scripts/sotfr_tresors.json")
