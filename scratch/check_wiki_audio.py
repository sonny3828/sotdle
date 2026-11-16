import urllib.request
import json
import re

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

# Check if wiki has audio files for shanties
url = 'https://seaofthieves.wiki.gg/api.php?action=query&list=allimages&aiprefix=Becalmed&aiprop=url|mime|size&format=json'
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    data = json.loads(resp.read().decode('utf-8'))
images = data.get('query', {}).get('allimages', [])
print('Found files with Becalmed on wiki:', len(images))
for img in images:
    print(' ', img.get('name'), img.get('mime'), img.get('url'))

