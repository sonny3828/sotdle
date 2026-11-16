import urllib.request
import re

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://compass-assets.com/'
}
url = 'https://compass-assets.com/view/audio/music/shanties'
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    html = resp.read().decode('utf-8', errors='ignore')

# Look for json or data attributes
for m in re.finditer(r'<script[^>]*type=[\"\']application/json[\"\'][^>]*>(.*?)</script>', html, re.DOTALL):
    print('Found json script:', m.group(1)[:200])

for m in re.finditer(r'data-[a-zA-Z0-9_\-]+="([^"]+)"', html):
    val = m.group(1)
    if 'shant' in val.lower() or 'audio' in val.lower() or '.mp3' in val.lower() or '.ogg' in val.lower():
        print('Found data attribute:', m.group(0)[:150])

