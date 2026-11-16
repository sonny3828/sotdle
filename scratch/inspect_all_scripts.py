import urllib.request
import re
from bs4 import BeautifulSoup

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
req = urllib.request.Request('https://compass-assets.com/view/audio/music/shanties', headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

soup = BeautifulSoup(html, 'html.parser')
for idx, s in enumerate(soup.find_all('script')):
    src = s.get('src')
    if src:
        print(f'Script {idx} src: {src}')
    else:
        print(f'Script {idx} inline: {s.get_text()[:100]}...')

