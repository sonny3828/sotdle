import urllib.request
import urllib.error
import json

base = 'https://compass-assets-prod.sotcompass.workers.dev'
token = '1a5c963f0bff99fc282ba24cbae6854bee8efcf53cca3521f59929f6b26027f0'

headers_variants = [
    {'Authorization': f'Bearer {token}'},
    {'x-compass-read-token': token},
    {'x-api-key': token},
    {'x-token': token},
    {'Referer': 'https://compass-assets.com/'},
    {'Origin': 'https://compass-assets.com'},
    {'Host': 'compass-assets-prod.sotcompass.workers.dev', 'Origin': 'https://compass-assets.com', 'Authorization': f'Bearer {token}'}
]

for idx, h in enumerate(headers_variants):
    u = base + '/folders/view?slug=audio/music/shanties'
    req = urllib.request.Request(u, headers=h)
    try:
        with urllib.request.urlopen(req, timeout=3) as resp:
            print(f"Variant {idx} -> 200 OK! {len(resp.read())} bytes")
            break
    except urllib.error.HTTPError as e:
        print(f"Variant {idx} -> {e.code} ({e.read().decode('utf-8', errors='ignore')[:40]})")
    except Exception as e:
        print(f"Variant {idx} -> {e}")

