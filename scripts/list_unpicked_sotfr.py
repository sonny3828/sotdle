import json

with open('scripts/sotfr_tresors.json', 'r', encoding='utf-8') as f:
    items = json.load(f)

valid = [it for it in items if it.get('img_url')]

with open('js/loots.js', 'r', encoding='utf-8') as f:
    content = f.read()
start = content.find('const LOOTS = [') + len('const LOOTS = ')
end = content.find(';\n\nconst FACTION_UNIVERSAL')
current_loots = json.loads(content[start:end].strip())
current_images = set(it['image'].replace('images/loot/', '').replace('.webp', '') for it in current_loots)

print(f"Total valid in sotfr: {len(valid)}")
print(f"Currently in loots.js: {len(current_images)}")

unpicked = [it for it in valid if it['slug'] not in current_images]
print(f"\nUnpicked items in sotfr: {len(unpicked)}")
for it in unpicked:
    print(f"  {it['slug']:40s} | {it['title']}")
