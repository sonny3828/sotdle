# -*- coding: utf-8 -*-
"""
scripts/batch_blur_all_sails.py
Telecharge et genere les versions WebP floutees (niveaux 5 a 0 + miniature)
pour l'ensemble des 431 voiles officielles de Sea of Thieves.
Saute automatiquement les voiles deja generees dans images/sails/.
Strictement aucun emoji dans l'ensemble du script.
"""

import json
import urllib.request
import urllib.parse
import os
import io
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from PIL import Image, ImageFilter

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

BLUR_LEVELS = {
    5: 45.0,  # Flou maximal (tentative 1)
    4: 30.0,  # Flou lourd (tentative 2)
    3: 18.0,  # Flou moyen (tentative 3)
    2: 9.0,   # Flou modere (tentative 4)
    1: 3.5,   # Flou leger (tentative 5)
    0: 0.0    # Net / Revelation (victoire / defaite)
}

TARGET_SIZE = (512, 512)
THUMB_SIZE = (54, 54)
OUT_DIR = os.path.join("images", "sails")
os.makedirs(OUT_DIR, exist_ok=True)

def fnv1a_sail(sail_id):
    s = f"sotdle_sails_{sail_id}_2026"
    h = 0x811c9dc5
    for ch in s:
        h = (h ^ ord(ch)) & 0xFFFFFFFF
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"v_{h:08x}"

def download_image_bytes(sail):
    direct_url = sail.get('highres_image_url') or f"https://seaofthieves.wiki.gg/images/{sail['file_name']}"
    for attempt in range(3):
        try:
            req = urllib.request.Request(direct_url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=15) as resp:
                return resp.read()
        except Exception:
            time.sleep(0.5)

    # Repli : interrogation API MediaWiki imageinfo
    file_name = sail.get('file_name', '')
    if file_name:
        try:
            api_url = f"https://seaofthieves.wiki.gg/api.php?action=query&titles=File:{urllib.parse.quote(file_name)}&prop=imageinfo&iiprop=url&format=json"
            req2 = urllib.request.Request(api_url, headers=HEADERS)
            with urllib.request.urlopen(req2, timeout=15) as resp2:
                d = json.loads(resp2.read().decode('utf-8'))
                pages = d.get('query', {}).get('pages', {})
                for pid, pdata in pages.items():
                    info = pdata.get('imageinfo', [{}])[0]
                    resolved_url = info.get('url')
                    if resolved_url:
                        req3 = urllib.request.Request(resolved_url, headers=HEADERS)
                        with urllib.request.urlopen(req3, timeout=15) as resp3:
                            return resp3.read()
        except Exception as e2:
            print(f"  Erreur repli API {sail['englishName']}: {e2}")

    return None

def process_single_sail(sail):
    sail_id = sail['id']
    shash = fnv1a_sail(sail_id)
    
    # Verifier si deja complet
    needed_files = [os.path.join(OUT_DIR, f"{shash}_lvl{lvl}.webp") for lvl in BLUR_LEVELS]
    needed_files.append(os.path.join(OUT_DIR, f"{shash}_thumb.webp"))
    if all(os.path.exists(fp) for fp in needed_files):
        return (sail_id, True, "deja existant")

    raw_bytes = download_image_bytes(sail)
    if not raw_bytes:
        print(f"  Echec telechargement : ID {sail_id} - {sail['englishName']}")
        return (sail_id, False, "echec telechargement")

    try:
        im = Image.open(io.BytesIO(raw_bytes)).convert("RGBA")
        im_512 = im.resize(TARGET_SIZE, Image.Resampling.LANCZOS)
        
        # 1. Miniature 54x54 pour l'autocompletion
        thumb = im.resize(THUMB_SIZE, Image.Resampling.LANCZOS)
        thumb_path = os.path.join(OUT_DIR, f"{shash}_thumb.webp")
        thumb.save(thumb_path, "WEBP", quality=90)

        # 2. Les 6 niveaux de flou gaussien physique
        for lvl, radius in BLUR_LEVELS.items():
            fpath = os.path.join(OUT_DIR, f"{shash}_lvl{lvl}.webp")
            if radius > 0.0:
                blurred = im_512.filter(ImageFilter.GaussianBlur(radius=radius))
            else:
                blurred = im_512
            blurred.save(fpath, "WEBP", quality=90, method=6)

        return (sail_id, True, "succes")
    except Exception as e:
        print(f"  Erreur conversion ID {sail_id} ({sail['englishName']}): {e}")
        return (sail_id, False, str(e))

def main():
    with open("backend/data/sails.json", "r", encoding="utf-8") as f:
        sails = json.load(f)

    total = len(sails)
    print(f"Traitement par lots de {total} voiles...")

    t0 = time.time()
    success_count = 0
    skipped_count = 0
    failed_count = 0

    with ThreadPoolExecutor(max_workers=10) as executor:
        futures = {executor.submit(process_single_sail, s): s for s in sails}
        done_cnt = 0
        for f in as_completed(futures):
            done_cnt += 1
            sail_id, success, status = f.result()
            if success:
                if status == "deja existant":
                    skipped_count += 1
                else:
                    success_count += 1
            else:
                failed_count += 1

            if done_cnt % 25 == 0 or done_cnt == total:
                print(f"  Progression : {done_cnt}/{total} (Nouveaux: {success_count}, Existants: {skipped_count}, Echecs: {failed_count})")

    t1 = time.time()
    print("=" * 60)
    print(f"Traitement termine en {t1-t0:.2f}s !")
    print(f"  Total voiles : {total}")
    print(f"  Images creees : {success_count}")
    print(f"  Images deja presentes : {skipped_count}")
    print(f"  Echecs : {failed_count}")
    print("=" * 60)

if __name__ == "__main__":
    main()

