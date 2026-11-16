import os, json

files = os.listdir('images/loot')
print(f"Total files in images/loot: {len(files)}")
for f in sorted(files):
    size = os.path.getsize(os.path.join('images/loot', f))
    print(f"{f}: {size} bytes")

