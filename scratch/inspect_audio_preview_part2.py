import urllib.request

headers = {'User-Agent': 'Mozilla/5.0'}
url = 'https://compass-assets.com/_astro/AudioPreviewButton.B-djVaVJ.js'
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    txt = resp.read().decode('utf-8', errors='ignore')
    print(txt[1500:])

