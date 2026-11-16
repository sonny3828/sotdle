import urllib.request
import urllib.error

url = 'https://compass-assets-prod.sotcompass.workers.dev/api/folders/view?slug=audio/music/shanties'
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req) as resp:
        print('Status:', resp.status)
except urllib.error.HTTPError as e:
    print('HTTPError code:', e.code)
    print('HTTPError body:', e.read().decode('utf-8', errors='ignore'))
except Exception as e:
    print('Exception:', e)

