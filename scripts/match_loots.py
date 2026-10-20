import json
import re
import unicodedata

def normalize(text):
    text = text.lower()
    text = unicodedata.normalize('NFD', text)
    text = ''.join(c for c in text if unicodedata.category(c) != 'Mn')
    text = re.sub(r'[^a-z0-9]', '', text)
    return text

with open("scripts/sotfr_tresors.json", "r", encoding="utf-8") as f:
    sotfr_items = json.load(f)

print(f"Loaded {len(sotfr_items)} sotfr items.")

# Read loots.js to extract current LOOTS
with open("js/loots.js", "r", encoding="utf-8") as f:
    content = f.read()

# Parse loots roughly using regex
loot_matches = re.findall(r'\{\s*id:\s*(\d+),\s*name:\s*"([^"]+)",\s*englishName:\s*"([^"]+)"', content)

print(f"Found {len(loot_matches)} items in loots.js.")

sotfr_by_norm = {normalize(item['title']): item for item in sotfr_items}
sotfr_by_slug = {item['slug']: item for item in sotfr_items}

matched = []
unmatched = []

for lid, name, en in loot_matches:
    norm_name = normalize(name)
    found = None
    if norm_name in sotfr_by_norm:
        found = sotfr_by_norm[norm_name]
    else:
        # Try substring or token matching
        for s_norm, item in sotfr_by_norm.items():
            if norm_name in s_norm or s_norm in norm_name:
                found = item
                break
        if not found:
            # Try fuzzy or slug
            for item in sotfr_items:
                slug_norm = normalize(item['slug'])
                if norm_name in slug_norm or slug_norm in norm_name:
                    found = item
                    break

    if found:
        matched.append((lid, name, en, found['title'], found['slug'], found['img_url']))
    else:
        unmatched.append((lid, name, en))

print(f"\n--- MATCHED ({len(matched)} / {len(loot_matches)}) ---")
for lid, name, en, s_title, s_slug, s_img in matched:
    diff = " (EXACT)" if name == s_title else f" -> '{s_title}'"
    print(f"[{lid}] '{name}'{diff} | img: {bool(s_img)}")

if unmatched:
    print(f"\n--- UNMATCHED ({len(unmatched)}) ---")
    for lid, name, en in unmatched:
        print(f"[{lid}] '{name}' ({en})")
