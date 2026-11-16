import urllib.request
from bs4 import BeautifulSoup

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
req = urllib.request.Request('https://compass-assets.com/view/audio/music/shanties', headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

soup = BeautifulSoup(html, 'html.parser')
scripts = soup.find_all('script')
for idx in [3, 4, 6, 8]:
    if idx < len(scripts):
        print(f'=== SCRIPT {idx} ===')
        print(scripts[idx].get_text()[:1500])

