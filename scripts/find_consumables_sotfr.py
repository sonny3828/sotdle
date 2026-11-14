import json

with open('scripts/sotfr_tresors.json', 'r', encoding='utf-8') as f:
    items = json.load(f)

keywords = ['boulet', 'bombe', 'banane', 'ananas', 'grenade', 'mangue', 'coco', 'asticot', 'sangsue', 'ver', 'viande', 'poulet', 'porc', 'requin', 'invocateur', 'chaîné', 'chaine']

found = []
for it in items:
    t = it['title'].lower()
    for k in keywords:
        if k in t:
            found.append(it)
            break

print(f"Found {len(found)} in sotfr_tresors.json:")
for it in found:
    print(f"{it['slug']:35s} | {it['title']:30s} | {it.get('img_url')}")
