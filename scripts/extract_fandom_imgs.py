import re

with open(r'C:\Users\grand\.gemini\antigravity-ide\brain\ba1b807d-6c52-4caf-85e8-697e8d154dc4\.system_generated\steps\521\content.md', 'r', encoding='utf-8') as f:
    text = f.read()

imgs = re.findall(r'https://static\.wikia\.nocookie\.net/seaofthieves_gamepedia/images/[^\s\"\'<>]+', text)
for img in sorted(set(imgs)):
    print(img)
