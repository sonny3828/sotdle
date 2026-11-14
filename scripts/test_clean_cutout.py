import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

def isolate_inventory_item(url, name, is_dark_iron=False):
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = resp.read()
    im = Image.open(io.BytesIO(data)).convert('RGB')
    w, h = im.size
    
    # Target center region
    cx, cy = w // 2, h // 2
    
    # Create RGBA
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    pixels_in = im.load()
    pixels_out = out.load()
    
    for y in range(h):
        for x in range(w):
            r, g, b = pixels_in[x, y]
            # The background inventory circle is teal/slate where:
            # Blue is dominant or teal: b >= r + 8 or (g > r + 15 and b > r)
            is_teal_bg = (b > r + 10 and g > r) or (g > 60 and b > 75 and r < 65)
            
            # Corner / outside radial wheel vignette
            dist_sq = (x - cx)**2 + (y - cy)**2
            # Circular radius of panel is approx w * 0.44
            is_outside = dist_sq > (w * 0.46)**2
            
            if is_teal_bg or is_outside:
                pixels_out[x, y] = (r, g, b, 0)
            else:
                pixels_out[x, y] = (r, g, b, 255)
                
    a = out.split()[3]
    bbox = a.getbbox()
    print(f"{name:15s}: original size={im.size}, cropped bbox={bbox}")
    if bbox:
        cropped = out.crop(bbox)
        print(f"  Result size: {cropped.size}")
        cropped.save(f"scripts/{name}_cutout.png")
    return out

isolate_inventory_item("https://seaofthieves.wiki.gg/images/Cannonball.png", "cannonball")
isolate_inventory_item("https://seaofthieves.wiki.gg/images/Chainshot.png", "chainshot")
isolate_inventory_item("https://seaofthieves.wiki.gg/images/Firebomb.png", "firebomb")
isolate_inventory_item("https://seaofthieves.wiki.gg/images/Pineapple_inventory_panel.png", "pineapple")
isolate_inventory_item("https://seaofthieves.wiki.gg/images/Chicken_%28meat%29_inventory_panel.png", "chicken")
