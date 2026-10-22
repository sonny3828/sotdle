#!/usr/bin/env python3
"""
Generate pre-rendered black silhouette images for Sea of Thieves treasures.
Prevents leaking colored images or treasure names in the browser's Network tab.
"""

import json
import re
import os
from PIL import Image

def get_silhouette_hash(loot_id: int) -> str:
    s = f"sotdle_vault_{loot_id}_2026"
    h = 0x811c9dc5
    for c in s:
        h ^= ord(c)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"s_{h:08x}"

def main():
    with open('js/loots.js', 'r', encoding='utf-8') as f:
        content = f.read()

    m = re.search(r'const LOOTS = (\[.*?\]);', content, re.DOTALL)
    if not m:
        print("ERROR: could not find LOOTS in js/loots.js")
        return

    loots = json.loads(m.group(1))
    out_dir = 'images/silhouettes'
    os.makedirs(out_dir, exist_ok=True)
    
    count = 0
    for l in loots:
        loot_id = l['id']
        img_path = l.get('image', '')
        
        if not os.path.exists(img_path):
            img_path = img_path.replace('.webp', '.png')
            
        if not os.path.exists(img_path):
            print(f"Warning: image missing for {l['name']}: {img_path}")
            continue
            
        img = Image.open(img_path).convert('RGBA')
        _, _, _, a = img.split()
        
        # Silhouette color #050b14 matching the canvas fill
        silhouette = Image.new('RGBA', img.size, (5, 11, 20, 0))
        silhouette.putalpha(a)
        
        h_name = get_silhouette_hash(loot_id)
        webp_file = os.path.join(out_dir, f"{h_name}.webp")
        png_file = os.path.join(out_dir, f"{h_name}.png")
        
        silhouette.save(webp_file, 'WEBP', quality=85)
        silhouette.save(png_file, 'PNG', optimize=True)
        count += 1

    print(f"Successfully generated {count} silhouette pairs (.webp & .png) in {out_dir}")

if __name__ == '__main__':
    main()
