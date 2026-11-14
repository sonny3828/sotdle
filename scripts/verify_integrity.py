import json
import os
import re

with open('js/loots.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Extract JSON array
m = re.search(r'const LOOTS = (\[.*?\]);', content, re.DOTALL)
if not m:
    print('Failed to extract LOOTS array!')
    exit(1)

loots = json.loads(m.group(1))
print(f'Total loots loaded: {len(loots)}')

# 1. Check duplicate names
names_fr = [l['name'] for l in loots]
names_en = [l['englishName'] for l in loots]
assert len(names_fr) == len(set(names_fr)), f'Duplicate FR name: {[x for x in names_fr if names_fr.count(x) > 1]}'
assert len(names_en) == len(set(names_en)), f'Duplicate EN name: {[x for x in names_en if names_en.count(x) > 1]}'
print('No duplicate names (FR or EN)!')

# 2. Check images & silhouettes
def get_silhouette_hash(loot_id: int) -> str:
    s = f'sotdle_vault_{loot_id}_2026'
    h = 0x811c9dc5
    for c in s:
        h ^= ord(c)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f's_{h:08x}'

missing = []
for l in loots:
    img_path = l['image']
    if not os.path.exists(img_path):
        missing.append(('loot_img', img_path))
    h = get_silhouette_hash(l['id'])
    silh_w = f'images/silhouettes/{h}.webp'
    silh_p = f'images/silhouettes/{h}.png'
    if not os.path.exists(silh_w):
        missing.append(('silh_webp', silh_w))
    if not os.path.exists(silh_p):
        missing.append(('silh_png', silh_p))

if missing:
    print('MISSING ASSETS:', missing)
else:
    print('All images and silhouette masks exist on disk!')

# 3. Check categories & factions in i18n
with open('js/i18n.js', 'r', encoding='utf-8') as f:
    i18n_code = f.read()

for l in loots:
    cat = l['category']
    if f'"{cat}":' not in i18n_code:
        print(f'Missing category in i18n: {cat}')
    fac = l['faction']
    if f'"{fac}":' not in i18n_code:
        print(f'Missing faction in i18n: {fac}')

print('Validation completed successfully!')
