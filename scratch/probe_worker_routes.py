import urllib.request
import urllib.error
import json

base = 'https://compass-assets-prod.sotcompass.workers.dev'
test_routes = [
    '/folders/view?slug=audio/music/shanties',
    '/folder?slug=audio/music/shanties',
    '/folders/audio',
    '/folders',
    '/files/audio',
    '/files?folder=audio/music/shanties',
    '/search?q=Becalmed',
    '/search?keyword=Becalmed',
    '/folders/search?keyword=shanties',
    '/files/search?keyword=Becalmed'
]

for r in test_routes:
    u = base + r
    try:
        req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json'})
        with urllib.request.urlopen(req, timeout=3) as resp:
            data = resp.read()
            print(f"200 OK: {r} (len: {len(data)})")
            try:
                parsed = json.loads(data)
                print("  Keys:", list(parsed.keys()) if isinstance(parsed, dict) else len(parsed))
            except:
                pass
    except urllib.error.HTTPError as e:
        print(f"{e.code} Error: {r} -> {e.read().decode('utf-8', errors='ignore')[:60]}")
    except Exception as e:
        print(f"Other: {r} -> {e}")

