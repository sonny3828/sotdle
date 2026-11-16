import urllib.request

headers = {'User-Agent': 'Mozilla/5.0'}
for f in ['downloadQueue.BThRY4zp.js', 'AudioPreviewButton.B-djVaVJ.js']:
    url = f'https://compass-assets.com/_astro/{f}'
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            txt = resp.read().decode('utf-8', errors='ignore')
            print(f'=== {f} ({len(txt)} bytes) ===')
            print(txt[:1500])
    except Exception as e:
        print(f'Error {f}:', e)

