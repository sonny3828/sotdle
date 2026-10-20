import json, re, os

with open('js/loots.js', encoding='utf-8') as f:
    code = f.read()

m = re.search(r'const LOOTS = (\[.*?\]);', code, re.DOTALL)
loots = json.loads(m.group(1))

actual_files = set(os.listdir('images/loot'))

for l in loots:
    img = l['image']
    filename = os.path.basename(img)
    if filename not in actual_files:
        print(f"CASE OR FILENAME MISMATCH: {filename}")
    else:
        # Check if the filename in actual_files matches character by character (casing)
        for f in actual_files:
            if f.lower() == filename.lower() and f != filename:
                print(f"CASING DIFFERENCE: expected '{filename}' but disk has '{f}'")

print("Check finished.")
