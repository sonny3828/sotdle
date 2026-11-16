import requests

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
    'Referer': 'https://compass-assets.com/view/audio/music/shanties'
}

url = 'https://compass-assets.com/api/folders/view?slug=audio/music/shanties'
try:
    resp = requests.get(url, headers=headers, timeout=10)
    print('Status code:', resp.status_code)
    print('Content-Type:', resp.headers.get('content-type'))
    if resp.status_code == 200:
        data = resp.json()
        print('Folder title:', data.get('folder', {}).get('title'))
        print('Subfolders:', len(data.get('subfolders', [])))
        print('Files:', len(data.get('files', [])))
        for f in data.get('files', [])[:10]:
            print('  File:', f.get('filename'), f.get('file_url') or f.get('id'))
    else:
        print('Text:', resp.text[:300])
except Exception as e:
    print('Exception:', e)

