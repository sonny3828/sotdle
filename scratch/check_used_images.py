import re, os
from PIL import Image

with open('js/loots.js', 'r', encoding='utf-8') as f:
    text = f.read()

pattern = re.compile(r'\{\s*"id":\s*(\d+),\s*"name":\s*"([^"]+)",\s*"englishName":\s*"([^"]+)",\s*"category":\s*"([^"]+)".*?"image":\s*"([^"]+)"', re.DOTALL)
items = pattern.findall(text)

for lid, name, en, cat, img_path in items:
    png_path = img_path.replace('.webp', '.png')
    target = png_path if os.path.exists(png_path) else img_path
    if os.path.exists(target):
        im = Image.open(target)
        sz = os.path.getsize(target)
        # Check if dimensions are atypical (> 600 or large png size)
        if im.width > 600 or im.height > 600 or sz > 400000:
            print(f"[{lid:3s}] {name:35s} ({en:25s}) -> {target} ({im.size}, {sz} bytes)")
