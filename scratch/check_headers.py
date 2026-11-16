import os, struct

def get_image_info(path):
    if not os.path.exists(path):
        return "NOT FOUND"
    size = os.path.getsize(path)
    with open(path, 'rb') as f:
        head = f.read(32)
        if head.startswith(b'\x89PNG\r\n\x1a\n'):
            w, h = struct.unpack('>II', head[16:24])
            return f"PNG {w}x{h}, {size} bytes"
        elif head[:4] == b'RIFF' and head[8:12] == b'WEBP':
            return f"WEBP {size} bytes"
    return f"OTHER {size} bytes"

loot_dir = 'images/loot'
for f in sorted(os.listdir(loot_dir)):
    if f.endswith('.png') or f.endswith('.webp'):
        base = f.rsplit('.', 1)[0]
        # Check if suspicious
        if any(w in base for w in ['boulet', 'bombe', 'poulet', 'ananas', 'invocateur', 'banane', 'fruit', 'noix', 'mangue', 'viande', 'appat']):
            print(f"{f}: {get_image_info(os.path.join(loot_dir, f))}")

