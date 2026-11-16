import urllib.request

urls = [
    ('boulet-de-canon.png', 'https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/f/fa/Cannonball.png'),
    ('boulet-chaine.png', 'https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/f/fc/Chainshot.png'),
    ('bombe-incendiaire.png', 'https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/b/b0/Firebomb.png'),
    ('bombe-a-dispersion.png', 'https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/d/d9/Blunderbomb.png'),
    ('ananas.png', 'https://static.wikia.nocookie.net/seaofthieves_gamepedia/images/f/fb/Pineapple.png')
]

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.fandom.com/'
}

for name, url in urls:
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req) as resp:
            data = resp.read()
            is_png = data.startswith(b'\x89PNG')
            print(f"{name}: downloaded {len(data)} bytes, is_png={is_png}")
    except Exception as e:
        print(f"{name}: error {e}")
