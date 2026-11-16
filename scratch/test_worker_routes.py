import urllib.request
import urllib.error

routes = [
    'https://compass-assets-prod.sotcompass.workers.dev/',
    'https://compass-assets-prod.sotcompass.workers.dev/health',
    'https://compass-assets-prod.sotcompass.workers.dev/file/samples/test.mp3',
    'https://compass-assets-prod.sotcompass.workers.dev/file/headers/main-sm.webp',
    'https://compass-assets.com/main-icon.webp'
]

for r in routes:
    print('Testing:', r)
    try:
        req = urllib.request.Request(r, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=3) as resp:
            print('  Status:', resp.status, 'Len:', len(resp.read()))
    except urllib.error.HTTPError as e:
        print('  HTTPError:', e.code, e.read().decode('utf-8', errors='ignore')[:100])
    except Exception as e:
        print('  Error:', e)

