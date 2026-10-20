import os
import re

with open('js/loots.js', 'r', encoding='utf-8') as f:
    text = f.read()

imgs = re.findall(r'"image":\s*"([^"]+)"', text)
missing = [i for i in imgs if not os.path.exists(i)]
print(f"Total loots: {len(imgs)}")
print(f"Missing images: {len(missing)}")
for m in missing[:15]:
    print(" -", m)
