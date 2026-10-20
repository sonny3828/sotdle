import os
from PIL import Image

def optimize_image(src_path, dest_webp_path, max_dim=600):
    im = Image.open(src_path)
    
    # Ensure RGBA for transparency
    if im.mode != 'RGBA':
        im = im.convert('RGBA')
        
    # Resize if larger than max_dim while keeping aspect ratio
    w, h = im.size
    if max(w, h) > max_dim:
        im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        
    os.makedirs(os.path.dirname(dest_webp_path), exist_ok=True)
    
    # Save as WebP with full alpha transparency and high quality
    im.save(dest_webp_path, format='WEBP', quality=90, method=4)

    return os.path.getsize(src_path), os.path.getsize(dest_webp_path)

# Test on 3 characters and 3 loots
test_samples = [
    'images/characters/davy-jones.png',
    'images/characters/graymarrow.png',
    'images/characters/captain-flameheart.png',
    'images/loot/coffre-de-naufrage.png',
    'images/loot/crane-du-destin.png',
    'images/loot/boite-des-merveilles.png'
]

print("Testing optimization on samples:")
for p in test_samples:
    dest = p.replace('.png', '.webp')
    orig_sz, new_sz = optimize_image(p, dest)
    ratio = (1 - new_sz / orig_sz) * 100
    print(f" - {os.path.basename(p)}: {orig_sz/1024:.1f} KB -> {new_sz/1024:.1f} KB ({ratio:.1f}% reduction)")
