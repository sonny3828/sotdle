import glob
import os
from PIL import Image

artifacts_dir = r"C:\Users\grand\.gemini\antigravity-ide\brain\ba1b807d-6c52-4caf-85e8-697e8d154dc4"

# Find latest generated files
def find_latest(pattern):
    files = glob.glob(os.path.join(artifacts_dir, pattern))
    if not files:
        return None
    files.sort(key=os.path.getmtime, reverse=True)
    return files[0]

assets = [
    ("boulet-chaine", find_latest("chainshot_asset_*.jpg")),
    ("bombe-incendiaire", find_latest("firebomb_asset_*.jpg")),
    ("invocateur-de-squelettes", find_latest("bonecaller_asset_*.jpg")),
    ("ananas", find_latest("ananas_asset_*.jpg")),
    ("morceau-de-poulet", find_latest("poulet_asset_*.jpg")),
    ("boulet-de-canon", find_latest("cannonball_asset_*.jpg")),
]

os.makedirs('images/loot', exist_ok=True)

for slug, src_path in assets:
    if not src_path or not os.path.exists(src_path):
        print(f"ERROR: missing {slug} at {src_path}")
        continue
    
    im = Image.open(src_path).convert('RGB')
    w, h = im.size
    
    # Process white background removal with smooth alpha edge
    rgba = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    p_in = im.load()
    p_out = rgba.load()
    
    for y in range(h):
        for x in range(w):
            r, g, b = p_in[x, y]
            # distance from white (255, 255, 255)
            # if r, g, b are all > 240, make transparent
            min_val = min(r, g, b)
            if min_val >= 248:
                p_out[x, y] = (r, g, b, 0)
            elif min_val > 235:
                # smooth feather
                alpha = int(255 * (248 - min_val) / 13.0)
                p_out[x, y] = (r, g, b, alpha)
            else:
                p_out[x, y] = (r, g, b, 255)
                
    a = rgba.split()[3]
    bbox = a.getbbox()
    if bbox:
        cropped = rgba.crop(bbox)
        # Pad with 10px transparent border
        padded = Image.new('RGBA', (cropped.width + 20, cropped.height + 20), (0, 0, 0, 0))
        padded.paste(cropped, (10, 10))
        
        webp_path = f"images/loot/{slug}.webp"
        png_path = f"images/loot/{slug}.png"
        padded.save(webp_path, 'WEBP', quality=88)
        padded.save(png_path, 'PNG', optimize=True)
        print(f"SUCCESS: {slug:25s} -> saved size {padded.size}")
    else:
        print(f"ERROR: empty bbox for {slug}")
