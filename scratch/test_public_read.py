import urllib.request
import json

token = '1a5c963f0bff99fc282ba24cbae6854bee8efcf53cca3521f59929f6b26027f0'
url = 'https://web-crawler.compass-assets.com/__compass/public-read/api/folders/view?slug=audio/music/shanties'

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Authorization': f'Bearer {token}',
    'x-compass-read-token': token,
    'Accept': 'application/json'
}

req = urllib.request.Request(url, headers=headers)
try:
    with urllib.request.urlopen(req, timeout=10) as resp:
        print('Status:', resp.status)
        data = json.loads(resp.read().decode('utf-8'))
        print('Folder title:', data.get('folder', {}).get('title'))
        print('Subfolders:', len(data.get('subfolders', [])))
        print('Files:', len(data.get('files', [])))
        for sf in data.get('subfolders', []):
            print('  Subfolder:', sf.get('title'), sf.get('slug'))
        for f in data.get('files', [])[:10]:
            print('  File:', f.get('filename'), f.get('path'))
except Exception as e:
    print('Error:', e)

