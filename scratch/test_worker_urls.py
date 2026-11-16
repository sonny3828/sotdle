import urllib.request
import json

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Referer': 'https://compass-assets.com/view/audio/music/shanties',
    'Origin': 'https://compass-assets.com'
}

urls = [
    'https://compass-assets.com/api/folders/view?slug=audio/music/shanties',
    'https://compass-assets-prod.sotcompass.workers.dev/api/folders/view?slug=audio/music/shanties',
    'https://compass-assets-prod.sotcompass.workers.dev/file/audio/music/shanties'
]

for u in urls:
    print('Testing:', u)
    try:
        req = urllib.request.Request(u, headers=headers)
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = resp.read()
            print('  Status 200, length:', len(data))
    except Exception as e:
        print('  Error:', e)

