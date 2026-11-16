import re

with open('js/loots.js', 'r', encoding='utf-8') as f:
    text = f.read()

pattern = re.compile(r'\{\s*"id":\s*(\d+),\s*"name":\s*"([^"]+)",\s*"englishName":\s*"([^"]+)",\s*"category":\s*"([^"]+)"', re.DOTALL)
matches = pattern.findall(text)

print(f"Total loots found: {len(matches)}")
for m in matches:
    print(f"[{m[0]}] {m[1]} ({m[2]}) - {m[3]}")

