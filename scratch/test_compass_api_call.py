import urllib.request
import json

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}
url = 'https://compass-assets.com/api/folders/view?slug=audio/music/shanties'
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    data = json.loads(resp.read().decode('utf-8'))

print('Keys:', data.keys())
print('Folder title:', data.get('folder', {}).get('title'))
subfolders = data.get('subfolders', [])
print('Subfolders count:', len(subfolders))
files = data.get('files', [])
print('Files count:', len(files))
if subfolders:
    print('Sample subfolder:', subfolders[0])
if files:
    print('Sample file:', files[0])

