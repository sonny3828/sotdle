import os, struct

def get_image_info(path):
    size = os.path.getsize(path)
    with open(path, 'rb') as f:
        head = f.read(32)
        if head.startswith(b'\x89PNG\r\n\x1a\n'):
            w, h = struct.unpack('>II', head[16:24])
            return w, h, size
    return 0, 0, size

loot_dir = 'images/loot'
suspicious = []
for f in sorted(os.listdir(loot_dir)):
    if f.endswith('.png'):
        w, h, sz = get_image_info(os.path.join(loot_dir, f))
        if sz > 400000 or (w > 600 and h > 600 and sz > 300000):
            suspicious.append((f, w, h, sz))

print(f"Total suspicious large images: {len(suspicious)}")
for s in suspicious:
    print(f"{s[0]}: {s[1]}x{s[2]}, {s[3]} bytes")

