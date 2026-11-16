import os
from PIL import Image
import numpy as np

def fnv1a_32(val):
    s = f"sotdle_vault_{val}_2026"
    h = 0x811c9dc5
    for ch in s:
        h = (h ^ ord(ch)) & 0xFFFFFFFF
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"s_{h:08x}"

items = [
    {
        'id': 100,
        'name': 'boulet-de-canon',
        'src': 'scratch/wiki_inspect/cannonball_perfect_cut.png',
        'max_dim': 440
    },
    {
        'id': 101,
        'name': 'boulet-chaine',
        'src': 'scratch/wiki_inspect/test_chainshot_cut.png',
        'max_dim': 448
    },
    {
        'id': 102,
        'name': 'bombe-incendiaire',
        'src': 'scratch/wiki_inspect/firebomb_perfect_cut.png',
        'max_dim': 440
    },
    {
        'id': 103,
        'name': 'bombe-a-dispersion',
        'src': 'scratch/wiki_inspect/Blunderbomb.png',
        'max_dim': 440
    },
    {
        'id': 104,
        'name': 'invocateur-de-squelettes',
        'src': 'scratch/wiki_inspect/bone_caller_perfect_cut.png',
        'max_dim': 440
    },
    {
        'id': 109,
        'name': 'ananas',
        'src': 'scratch/wiki_inspect/pineapple_perfect_cut.png',
        'max_dim': 450
    },
    {
        'id': 110,
        'name': 'morceau-de-poulet',
        'src': 'scratch/wiki_inspect/chicken_perfect_cut.png',
        'max_dim': 440
    }
]

CANVAS_SIZE = 512

for it in items:
    name = it['name']
    lid = it['id']
    print(f"Processing {name} (ID {lid})...")
    img = Image.open(it['src']).convert('RGBA')
    
    # Tight crop to alpha
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    
    # Scale to fit max_dim preserving aspect ratio
    w, h = img.size
    scale = it['max_dim'] / max(w, h)
    new_w = int(round(w * scale))
    new_h = int(round(h * scale))
    scaled = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    
    # Center on 512x512 transparent canvas
    canvas_loot = Image.new('RGBA', (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
    paste_x = (CANVAS_SIZE - new_w) // 2
    paste_y = (CANVAS_SIZE - new_h) // 2
    canvas_loot.paste(scaled, (paste_x, paste_y), scaled)
    
    # Save color loot images
    loot_webp = os.path.join('images', 'loot', f"{name}.webp")
    loot_png = os.path.join('images', 'loot', f"{name}.png")
    canvas_loot.save(loot_webp, 'WEBP', quality=95)
    canvas_loot.save(loot_png, 'PNG', optimize=True)
    print(f"  Saved {loot_webp} ({os.path.getsize(loot_webp)} bytes) and {loot_png} ({os.path.getsize(loot_png)} bytes)")
    
    # Generate Silhouette
    silh_hash = fnv1a_32(lid)
    arr = np.array(canvas_loot)
    # Set RGB to #050b14 (5, 11, 20) preserving alpha channel
    silh_arr = np.zeros_like(arr)
    silh_arr[:, :, 0] = 5
    silh_arr[:, :, 1] = 11
    silh_arr[:, :, 2] = 20
    silh_arr[:, :, 3] = arr[:, :, 3]
    
    silh_img = Image.fromarray(silh_arr, 'RGBA')
    silh_webp = os.path.join('images', 'silhouettes', f"{silh_hash}.webp")
    silh_png = os.path.join('images', 'silhouettes', f"{silh_hash}.png")
    silh_img.save(silh_webp, 'WEBP', quality=95)
    silh_img.save(silh_png, 'PNG', optimize=True)
    print(f"  Saved {silh_webp} and {silh_png} (hash: {silh_hash})")

print("All 7 items and silhouettes built successfully!")

