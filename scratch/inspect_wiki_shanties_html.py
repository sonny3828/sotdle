import urllib.request
import json
from bs4 import BeautifulSoup

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}
url = 'https://seaofthieves.wiki.gg/api.php?action=parse&page=Shanties&prop=text&format=json'
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=15) as resp:
    data = json.loads(resp.read().decode('utf-8'))

html = data.get('parse', {}).get('text', {}).get('*', '')
soup = BeautifulSoup(html, 'html.parser')
tables = soup.find_all('table')
print('Found tables:', len(tables))
for t in tables:
    rows = t.find_all('tr')
    print(f'Table with {len(rows)} rows.')
    for r in rows[:10]:
        ths = [th.get_text().strip() for th in r.find_all('th')]
        tds = [td.get_text().strip() for td in r.find_all('td')]
        imgs = [img['src'] for img in r.find_all('img') if 'src' in img.attrs]
        print(ths, tds[:2], imgs)

