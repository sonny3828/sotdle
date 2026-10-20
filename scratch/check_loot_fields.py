import json, re

with open('js/loots.js', encoding='utf-8') as f:
    code = f.read()

m = re.search(r'const LOOTS = (\[.*?\]);', code, re.DOTALL)
if m:
    loots = json.loads(m.group(1))
    for l in loots:
        if not l.get('image'):
            print("Loot without image:", l['id'], l['name'])
        if not l.get('emoji'):
            print("Loot without emoji:", l['id'], l['name'])
    print("Done checking all", len(loots), "loots.")
