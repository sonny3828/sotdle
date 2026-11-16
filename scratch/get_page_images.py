import urllib.request, json

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

url = 'https://seaofthieves.wiki.gg/api.php?action=query&titles=Fruit|Meat|Cannonball|Chainshot|Throwables&prop=images&imlimit=50&format=json'
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode())
    for pid, p in data.get('query', {}).get('pages', {}).items():
        print(f"=== Page: {p.get('title')} ===")
        for im in p.get('images', []):
            print('  ', im['title'])

