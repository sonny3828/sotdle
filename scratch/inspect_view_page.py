import urllib.request

headers = {'User-Agent': 'Mozilla/5.0'}
for f in ['config.DwfHZrtR.js', 'ViewPage.D2avZ8wF.js']:
    url = f'https://compass-assets.com/_astro/{f}'
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            txt = resp.read().decode('utf-8', errors='ignore')
            print(f'=== {f} ({len(txt)} bytes) ===')
            print(txt[:1000])
    except Exception as e:
        print(f'Error {f}:', e)

