import urllib.request
import json
import re

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}
url = 'https://seaofthieves.wiki.gg/api.php?action=parse&page=Shanties&prop=wikitext|text&format=json'
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=15) as resp:
    data = json.loads(resp.read().decode('utf-8'))

wt = data.get('parse', {}).get('wikitext', {}).get('*', '')
print('Wikitext length:', len(wt))
print(wt[:1500])

