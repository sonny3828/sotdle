import json, re, os

with open('js/loots.js', encoding='utf-8') as f:
    code = f.read()

m = re.search(r'const LOOTS = (\[.*?\]);', code, re.DOTALL)
loots = json.loads(m.group(1))

for l in loots:
    img = l['image']
    if not os.path.isfile(img):
        print(f"BROKEN PATH: ID {l['id']} - {l['name']} -> {img}")
    else:
        # Check size
        size = os.path.getsize(img)
        if size == 0:
            print(f"EMPTY FILE: ID {l['id']} - {l['name']} -> {img}")

print("Verification complete.")
