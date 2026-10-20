import re
import os

with open('js/loots.js', encoding='utf-8') as f:
    text = f.read()

images = re.findall(r'"image":\s*"([^"]+)"', text)
print(f"Total loot images referenced in loots.js: {len(images)}")

existing = [img for img in images if os.path.exists(img)]
missing = [img for img in images if not os.path.exists(img)]

print(f"Existing images on disk: {len(existing)}")
print(f"Missing images on disk: {len(missing)}")

if missing:
    print("Sample missing images:")
    for m in missing[:10]:
        print(" ", m)

# Let's list files in images/loot/
if os.path.exists("images/loot"):
    files = os.listdir("images/loot")
    print(f"Total files in images/loot/: {len(files)}")
    print("Sample files in images/loot/:", files[:10])
else:
    print("images/loot directory does not exist!")
