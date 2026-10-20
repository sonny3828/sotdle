import os
import re

with open('js/characters.js', 'r', encoding='utf-8') as f:
    text = f.read()
chars = re.findall(r'"image":\s*"([^"]+)"', text)
missing_chars = [c for c in chars if not os.path.exists(c.replace('.png', '.webp'))]
print(f"Characters: {len(chars)} total. Missing WebP: {len(missing_chars)}")

with open('js/loots.js', 'r', encoding='utf-8') as f:
    text = f.read()
loots = re.findall(r'"image":\s*"([^"]+)"', text)
missing_loots = [l for l in loots if not os.path.exists(l.replace('.png', '.webp'))]
print(f"Loots: {len(loots)} total. Missing WebP: {len(missing_loots)}")
