import urllib.request
import json

headers = {'User-Agent': 'Mozilla/5.0'}
urls = [
    'https://compass-assets.com/api/folders/search?keyword=Becalmed',
    'https://compass-assets.com/api/folders/audio',
    'https://compass-assets.com/api/files/search?keyword=shanties',
    'https://compass-assets.com/api/items?type=shanty'
]

for u in urls:
    print('Testing URL:', u)
    try:
        req = urllib.request.Request(u, headers=headers)
        with urllib.request.urlopen(req, timeout=3) as resp:
            data = resp.read()
            print('  Status 200, length:', len(data))
    except Exception as e:
        print('  Result:', e)

