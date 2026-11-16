import urllib.request
import re

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
js_url = 'https://compass-assets.com/_astro/Main.astro_astro_type_script_index_0_lang.Bpk94qPt.js'
req = urllib.request.Request(js_url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    js_text = resp.read().decode('utf-8', errors='ignore')

print('JS length:', len(js_text))
for m in re.finditer(r'/api/[a-zA-Z0-9_\-/]+', js_text):
    print('Found API endpoint in JS:', m.group(0))

for m in re.finditer(r'https://[a-zA-Z0-9_\-\.]+\.workers\.dev/[a-zA-Z0-9_\-/]+', js_text):
    print('Found Worker URL in JS:', m.group(0))

