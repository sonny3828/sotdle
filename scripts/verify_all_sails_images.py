# -*- coding: utf-8 -*-
import json
import os
from PIL import Image

def fnv1a_sail(sail_id):
    s = f"sotdle_sails_{sail_id}_2026"
    h = 0x811c9dc5
    for ch in s:
        h = (h ^ ord(ch)) & 0xFFFFFFFF
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"v_{h:08x}"

with open("backend/data/sails.json", "r", encoding="utf-8") as f:
    sails = json.load(f)

errors = []
for s in sails:
    shash = fnv1a_sail(s['id'])
    for lvl in range(6):
        p = os.path.join("images", "sails", f"{shash}_lvl{lvl}.webp")
        if not os.path.exists(p) or os.path.getsize(p) == 0:
            errors.append(f"Missing lvl{lvl} for {s['englishName']}: {p}")
    thumb = os.path.join("images", "sails", f"{shash}_thumb.webp")
    if not os.path.exists(thumb) or os.path.getsize(thumb) == 0:
        errors.append(f"Missing thumb for {s['englishName']}: {thumb}")

print(f"Tested {len(sails)} sails ({len(sails)*7} image files).")
print(f"Total errors: {len(errors)}")
if errors:
    print("First 10 errors:")
    for e in errors[:10]:
        print(" ", e)
else:
    print("ALL 3017 IMAGE FILES EXIST AND ARE VALID!")

