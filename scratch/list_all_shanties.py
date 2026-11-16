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
table = soup.find_all('table')[1]
for idx, r in enumerate(table.find_all('tr')[1:], start=1):
    ths = [th.get_text().strip() for th in r.find_all('th')]
    tds = [td.get_text().strip() for td in r.find_all('td')]
    img = r.find('img')
    img_src = img['src'] if img else ''
    name = ths[1] if len(ths) > 1 else ''
    source = tds[0] if len(tds) > 0 else ''
    reqs = tds[1] if len(tds) > 1 else ''
    print(f"{idx:2}. {name:30} | {source:20} | {img_src}")

