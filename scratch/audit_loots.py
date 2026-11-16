import json, os, struct, re

with open('js/loots.js', 'r', encoding='utf-8') as f:
    text = f.read()

pattern = re.compile(r'\{\s*"id":\s*(\d+),\s*"name":\s*"([^"]+)",\s*"englishName":\s*"([^"]+)",\s*"category":\s*"([^"]+)".*?"image":\s*"([^"]+)"', re.DOTALL)
items = pattern.findall(text)

def get_img_info(rel_path):
    # Try .webp then .png
    candidates = [rel_path]
    if rel_path.endswith('.webp'):
        candidates.append(rel_path.replace('.webp', '.png'))
    elif rel_path.endswith('.png'):
        candidates.append(rel_path.replace('.png', '.webp'))
    
    for p in candidates:
        if os.path.exists(p):
            sz = os.path.getsize(p)
            w, h = 0, 0
            with open(p, 'rb') as f:
                head = f.read(32)
                if head.startswith(b'\x89PNG\r\n\x1a\n'):
                    w, h = struct.unpack('>II', head[16:24])
            return p, sz, w, h
    return None, 0, 0, 0

print(f"Total items in LOOTS: {len(items)}")
suspicious_items = []

for lid, name, en_name, cat, img in items:
    path, sz, w, h = get_img_info(img)
    # Check if suspicious: large png size, or large dimensions, or specifically projectiles
    is_suspicious = False
    if sz > 400000:
        is_suspicious = True
    if w > 700 or h > 700:
        if sz > 200000:
            is_suspicious = True
    if cat in ['Projectile']:
        is_suspicious = True
        
    if is_suspicious:
        suspicious_items.append((lid, name, en_name, cat, img, path, sz, w, h))

print(f"\nSuspicious items count: {len(suspicious_items)}")
for it in suspicious_items:
    print(f"[{it[0]}] {it[1]} ({it[2]}) | Cat: {it[3]} | File: {it[5]} ({it[6]} bytes, {it[7]}x{it[8]})")

