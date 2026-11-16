# -*- coding: utf-8 -*-
"""
SOTDLE - scripts/finish_sails_batch.py
Finalisation rapide et concurrente des voiles manquantes.
Strictement aucun emoji.
"""

import urllib.request
import urllib.parse
import json
import os
import io
import time
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageFilter

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

def fnv1a_sail(sail_id):
    s = f"sotdle_sails_{sail_id}_2026"
    h = 0x811c9dc5
    for ch in s:
        h = (h ^ ord(ch)) & 0xFFFFFFFF
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"v_{h:08x}"

BLUR_LEVELS = {
    5: 45.0,
    4: 30.0,
    3: 18.0,
    2: 9.0,
    1: 3.5,
    0: 0.0
}

TARGET_SIZE = (512, 512)
THUMB_SIZE = (54, 54)
OUT_DIR = os.path.join("images", "sails")
os.makedirs(OUT_DIR, exist_ok=True)

with open("backend/data/sails.json", "r", encoding="utf-8") as f:
    sails = json.load(f)

def process_one(s):
    sail_id = s['id']
    shash = fnv1a_sail(sail_id)
    thumb_path = os.path.join(OUT_DIR, f"{shash}_thumb.webp")
    lvl0_path = os.path.join(OUT_DIR, f"{shash}_lvl0.webp")
    lvl5_path = os.path.join(OUT_DIR, f"{shash}_lvl5.webp")

    if os.path.exists(thumb_path) and os.path.exists(lvl0_path) and os.path.exists(lvl5_path):
        return True

    img_url = s['highres_image_url']
    im = None
    try:
        req = urllib.request.Request(img_url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = resp.read()
        im = Image.open(io.BytesIO(data)).convert("RGBA")
    except Exception as e1:
        try:
            api_url = f"https://seaofthieves.wiki.gg/api.php?action=query&titles=File:{urllib.parse.quote(s['file_name'])}&prop=imageinfo&iiprop=url&format=json"
            req2 = urllib.request.Request(api_url, headers=HEADERS)
            with urllib.request.urlopen(req2, timeout=10) as resp2:
                api_res = json.loads(resp2.read().decode('utf-8'))
                pages = api_res.get('query', {}).get('pages', {})
                for pid, pdata in pages.items():
                    direct_url = pdata.get('imageinfo', [{}])[0].get('url')
                    if direct_url:
                        req3 = urllib.request.Request(direct_url, headers=HEADERS)
                        with urllib.request.urlopen(req3, timeout=10) as resp3:
                            im = Image.open(io.BytesIO(resp3.read())).convert("RGBA")
                            break
        except Exception:
            return False

    if not im:
        return False

    # Redimensionnement 512x512
    im_512 = im.resize(TARGET_SIZE, Image.Resampling.BILINEAR)

    # 1. Vignette 54x54
    thumb = im.resize(THUMB_SIZE, Image.Resampling.BILINEAR)
    thumb.save(thumb_path, "WEBP", quality=85)

    # 2. Niveaux de flou
    for lvl, radius in BLUR_LEVELS.items():
        fname = f"{shash}_lvl{lvl}.webp"
        fpath = os.path.join(OUT_DIR, fname)
        if radius > 0.0:
            blurred = im_512.filter(ImageFilter.GaussianBlur(radius=radius))
        else:
            blurred = im_512
        blurred.save(fpath, "WEBP", quality=85)

    print(f"Traite: [{sail_id}/100] {s['englishName']}")
    return True

print("Traitement concurrent des voiles restantes...")
with ThreadPoolExecutor(max_workers=6) as ex:
    results = list(ex.map(process_one, sails))

print(f"Termine : {sum(1 for r in results if r)}/100 voiles pretes.")

# Verification
missing_count = 0
for s in sails:
    shash = fnv1a_sail(s['id'])
    for lvl in range(6):
        if not os.path.exists(os.path.join(OUT_DIR, f"{shash}_lvl{lvl}.webp")):
            missing_count += 1
    if not os.path.exists(os.path.join(OUT_DIR, f"{shash}_thumb.webp")):
        missing_count += 1

print(f"Fichiers manquants : {missing_count} (0 attendu)")

# Generation js/sails_data.js
sails_json_str = json.dumps(sails, ensure_ascii=False, indent=2)

js_content = f"""/* ============================================================
   SOTDLE - js/sails_data.js
   Base de donnees 100% authentique de Sea of Thieves extraite de seaofthieves.wiki.gg.
   Aucune image generee par IA.
   Strictement aucun emoji dans l'ensemble du fichier.
   ============================================================ */

'use strict';

const SAILS = {sails_json_str};

/**
 * Calcul du hash FNV-1a d'une voile pour l'URL des images
 */
function getSailHash(sailId) {{
  const str = "sotdle_sails_" + sailId + "_2026";
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {{
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }}
  return "v_" + (h >>> 0).toString(16).padStart(8, '0');
}}

/**
 * URL de l'image de voile selon le niveau de tentative (5 a 0)
 */
function getSailImageUrl(sail, level) {{
  if (!sail || typeof sail.id === 'undefined') return '';
  const lvl = (typeof level === 'number') ? level : 5;
  const hash = getSailHash(sail.id);
  return 'images/sails/' + hash + '_lvl' + lvl + '.webp';
}}

/**
 * URL de la vignette miniature pour l'autocompletion (54x54)
 */
function getSailThumbUrl(sail) {{
  if (!sail || typeof sail.id === 'undefined') return '';
  const hash = getSailHash(sail.id);
  return 'images/sails/' + hash + '_thumb.webp';
}}

/**
 * Algorithme deterministe de selection de la voile quotidienne
 */
function getDailySail(offset = 0, difficulty = 'normal') {{
  const now = new Date();
  if (offset) now.setDate(now.getDate() - offset);
  const utcYear = now.getUTCFullYear();
  const utcMonth = now.getUTCMonth();
  const utcDate = now.getUTCDate();
  const seedString = 'sotdle_sails_' + utcYear + '_' + (utcMonth + 1) + '_' + utcDate + '_' + difficulty;
  
  let hash = 0x811c9dc5;
  for (let i = 0; i < seedString.length; i++) {{
    hash ^= seedString.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }}
  
  const positiveHash = Math.abs(hash >>> 0);
  const index = positiveHash % SAILS.length;
  return SAILS[index];
}}

/**
 * Recherche textuelle pour l'autocompletion
 */
function findMatchingSails(query) {{
  if (!query || typeof query !== 'string') return [];
  const q = query.trim().toLowerCase();
  if (q.length < 1) return [];

  return SAILS.filter(s => {{
    const nameMatch = s.name.toLowerCase().includes(q);
    const engMatch = (s.englishName || '').toLowerCase().includes(q);
    const setMatch = s.set && s.set.toLowerCase().includes(q);
    return nameMatch || engMatch || setMatch;
  }});
}}

if (typeof module !== 'undefined' && module.exports) {{
  module.exports = {{
    SAILS,
    getSailHash,
    getSailImageUrl,
    getSailThumbUrl,
    getDailySail,
    findMatchingSails
  }};
}}
"""

with open("js/sails_data.js", "w", encoding="utf-8") as f:
    f.write(js_content)

print("js/sails_data.js genere avec succes !")
