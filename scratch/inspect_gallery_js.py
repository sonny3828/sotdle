import urllib.request
import re

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
url = 'https://compass-assets.com/_astro/BrowserFolderGallery.UvsShCE8.js'
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    js_text = resp.read().decode('utf-8', errors='ignore')

print('JS length:', len(js_text))
for m in re.finditer(r'fetch\([^\)]+\)', js_text):
    print('Fetch call:', m.group(0))

for m in re.finditer(r'/api/[a-zA-Z0-9_\-/]+', js_text):
    print('API path:', m.group(0))

for m in re.finditer(r'https://[^\s\"\'`\<\>]+', js_text):
    print('URL:', m.group(0))

