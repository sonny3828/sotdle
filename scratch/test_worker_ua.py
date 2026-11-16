import urllib.request
import urllib.error

base = 'https://compass-assets-prod.sotcompass.workers.dev'
token = '1a5c963f0bff99fc282ba24cbae6854bee8efcf53cca3521f59929f6b26027f0'

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Authorization': f'Bearer {token}',
    'Accept': 'application/json'
}

u = base + '/folders/view?slug=audio/music/shanties'
req = urllib.request.Request(u, headers=headers)
try:
    with urllib.request.urlopen(req, timeout=3) as resp:
        print(f"200 OK! {len(resp.read())} bytes")
except urllib.error.HTTPError as e:
    print(f"{e.code} ({e.read().decode('utf-8', errors='ignore')})")
except Exception as e:
    print(e)

