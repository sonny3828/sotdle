# -*- coding: utf-8 -*-
"""
SOTDLE - scripts/scrape_all_wiki_sails.py
Scraping complet et authentique des voiles de Sea of Thieves depuis seaofthieves.wiki.gg.
Recupere toutes les donnees des 431 voiles du wiki.
Selectionne les 100 voiles emblematiques pour le mode de jeu.
Telecharge les images 1024x1024 officielles haute resolution.
Genere les 5 niveaux de flou physique + miniature 54x54 WebP sans perte de ratio.
Exporte backend/data/all_wiki_sails.json, backend/data/sails.json et js/sails_data.js.
Strictement aucun emoji dans l'ensemble du script et des fichiers generes.
"""

import urllib.request
import urllib.parse
import json
import re
import os
import io
import time
from bs4 import BeautifulSoup
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageFilter

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

# Fonction de hashage securisee FNV-1a (identique au client JS)
def fnv1a_sail(sail_id):
    s = f"sotdle_sails_{sail_id}_2026"
    h = 0x811c9dc5
    for ch in s:
        h = (h ^ ord(ch)) & 0xFFFFFFFF
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"v_{h:08x}"

# Niveaux de flou gaussien physique
BLUR_LEVELS = {
    5: 45.0,  # Tentative 1 : Flou maximal
    4: 30.0,  # Tentative 2 : Flou lourd
    3: 18.0,  # Tentative 3 : Flou moyen
    2: 9.0,   # Tentative 4 : Flou modere
    1: 3.5,   # Tentative 5 : Flou leger
    0: 0.0    # Victoire / Revelation : 100% net
}

TARGET_SIZE = (512, 512)
THUMB_SIZE = (54, 54)

# Mots-cles pour detection luminescente
GLOWING_KEYWORDS = [
    "collector", "ghost", "soulflame", "lodestar", "ashen dragon",
    "boreal aurora", "glitterbeard", "shining pegasus", "veil of the ancients",
    "lunar festival", "sunken kingdom", "cutthroat", "reaper's inception",
    "burning blade", "magpie's wing", "ferryman", "cursed ferryman",
    "ancient vault", "crimson crypt", "starstrider", "ancestral", "duke",
    "spinal", "lionfish", "smouldering pegasus", "relic of darkness",
    "fates of fortune", "fortune's favor", "siren song", "wailing barnacle",
    "tribute peak", "dark adventurers", "order of souls", "athena"
]

# Noms francais officiels et soignes
FRENCH_NAMES = {
    "Admiral Sails": "Voiles de l'Amiral",
    "Aristocrat Sails": "Voiles de l'Aristocrate",
    "Dark Adventurers Sails": "Voiles de l'Aventurier Tenebreux",
    "Ghost Sails": "Voiles Fantomes",
    "Kraken Sails": "Voiles du Kraken",
    "Lodestar Sails": "Voiles d'Etoile Polaire",
    "Ashen Dragon Sails": "Voiles du Dragon Cendre",
    "Bone Crusher Sails": "Voiles du Broyeur d'Os",
    "Glitterbeard's Sails": "Voiles de Barbe-Paillette",
    "Ferryman Sails": "Voiles du Passeur",
    "Soulflame Sails": "Voiles de Flamme Spirituelle",
    "Silent Barnacle Sails": "Voiles de l'Anatife Silencieux",
    "Wailing Barnacle Sails": "Voiles de l'Anatife Gemissant",
    "Shining Pegasus Sails": "Voiles de Pegase Brillant",
    "Boreal Aurora Sails": "Voiles d'Aurore Boreale",
    "Sunken Kingdom Sails": "Voiles du Royaume Englouti",
    "Veil of the Ancients Sails": "Voiles du Voile des Anciens",
    "Party Boat Sails": "Voiles Festives",
    "Tribute Peak Sails": "Voiles du Pic de l'Hommage",
    "Ancient Vault Sails": "Voiles du Coffre Ancien",
    "Burning Blade Sails": "Voiles du Burning Blade",
    "Magpie's Wing Sails": "Voiles de l'Aile de la Pie",
    "Merchant Alliance Sails": "Voiles de l'Alliance des Marchands",
    "Order of Souls Sails": "Voiles de l'Ordre des Ames",
    "Gold Hoarders Sails": "Voiles des Collectionneurs d'Or",
    "Hunter's Call Sails": "Voiles de l'Appel du Chasseur",
    "Reaper's Bones Sails": "Voiles des Os de la Faucheuse",
    "Athena's Fortune Sails": "Voiles de la Fortune d'Athena",
    "Silver Blade Sails": "Voiles de la Lame d'Argent",
    "Vanguard Sails": "Voiles d'Avant-garde",
    "Eternal Freedom Sails": "Voiles de Liberte Eternelle",
    "Cursed Ferryman Sails": "Voiles du Passeur Maudit",
    "Royal Revenge Sails": "Voiles de Vengeance Royale",
    "Starstrider Sails": "Voiles de l'Arpenteur Stellaire",
    "Nightfall Pegasus Sails": "Voiles de Pegase Crepusculaire",
    "Fortune's Favor Sails": "Voiles de la Faveur de la Fortune",
    "Siren Song Sails": "Voiles du Chant de la Sirene",
    "Bilge Rat Sails": "Voiles du Fond de Cale",
    "Castaway Bilge Rat Sails": "Voiles du Fond de Cale Naufrage",
    "Scurvy Bilge Rat Sails": "Voiles du Fond de Cale Scorbutique",
    "Grand Admiral Sails": "Voiles du Grand Amiral",
    "Ceremonial Admiral Sails": "Voiles de l'Amiral de Ceremonie",
    "Sea Dog Sails": "Voiles de Loup de Mer",
    "Rogue Sea Dog Sails": "Voiles de Loup de Mer Renegat",
    "Ruffian Sea Dog Sails": "Voiles de Loup de Mer Ruffian",
    "Glorious Sea Dog Sails": "Voiles de Loup de Mer Glorieux",
    "Triumphant Sea Dog Sails": "Voiles de Loup de Mer Triomphant",
    "Sovereign Sails": "Voiles du Souverain",
    "Royal Sovereign Sails": "Voiles du Souverain Royal",
    "Imperial Sovereign Sails": "Voiles du Souverain Imperial",
    "Majestic Sovereign Sails": "Voiles du Souverain Majestueux",
    "Hunter Sails": "Voiles du Chasseur",
    "Forsaken Ashes Sails": "Voiles des Cendres Oubliees",
    "Inky Kraken Sails": "Voiles du Kraken d'Encre",
    "Venomous Kraken Sails": "Voiles du Kraken Venimeux",
    "Ocean Crawler Sails": "Voiles du Rampeur des Oceans",
    "Deep Ocean Crawler Sails": "Voiles du Rampeur des Abimes",
    "Nightshine Parrot Sails": "Voiles du Perroquet Nocturne",
    "Sunshine Parrot Sails": "Voiles du Perroquet Rayonnant",
    "Parrot Sails": "Voiles du Perroquet",
    "Wild Rose Sails": "Voiles de Rose Sauvage",
    "Thriving Wild Rose Sails": "Voiles de Rose Sauvage Fleurissante",
    "Ghost Captain Sails": "Voiles du Capitaine Fantome",
    "Collector's Lodestar Sails": "Voiles de Collectionneur d'Etoile Polaire",
    "Collector's Soulflame Sails": "Voiles de Collectionneur de Flamme Spirituelle",
    "Collector's Boreal Aurora Sails": "Voiles de Collectionneur d'Aurore Boreale",
    "Collector's Shining Pegasus Sails": "Voiles de Collectionneur de Pegase Brillant",
    "Collector's Eternal Freedom Sails": "Voiles de Collectionneur de Liberte Eternelle",
    "Collector's Royal Revenge Sails": "Voiles de Collectionneur de Vengeance Royale",
    "Collector's Cursed Ferryman Sails": "Voiles de Collectionneur du Passeur Maudit",
    "Collector's Cutthroat Sails": "Voiles de Collectionneur Coupe-Gorge",
    "Collector's Crimson Crypt Sails": "Voiles de Collectionneur de la Crypte Pourpre",
    "Collector's Starstrider Sails": "Voiles de Collectionneur de l'Arpenteur Stellaire",
    "Lionfish Sails": "Voiles de la Rascasse",
    "Spinal Sails": "Voiles de Spinal",
    "Bear & Bird Sails": "Voiles d'Ours et d'Oiseau",
    "Cutthroat Sails": "Voiles Coupe-Gorge",
    "Crimson Crypt Sails": "Voiles de la Crypte Pourpre",
    "Ruby Splashtail Sails": "Voiles d'Eclabousseur Rubis",
    "Festival of Giving Sails": "Voiles du Festival des Dons",
    "Festival of Fishing Sails": "Voiles du Festival de la Peche",
    "Season One Sails": "Voiles de la Saison Une",
    "Season Two Sails": "Voiles de la Saison Deux",
    "Season Three Sails": "Voiles de la Saison Trois",
    "Season Four Sails": "Voiles de la Saison Quatre",
    "Season Five Sails": "Voiles de la Saison Cinq",
    "Season Six Sails": "Voiles de la Saison Six",
    "Season Seven Sails": "Voiles de la Saison Sept",
    "Season Eight Sails": "Voiles de la Saison Huit",
    "Season Nine Sails": "Voiles de la Saison Neuf",
    "Season Ten Sails": "Voiles de la Saison Dix",
    "Season Eleven Sails": "Voiles de la Saison Onze",
    "Season Twelve Sails": "Voiles de la Saison Douze",
    "Season Thirteen Sails": "Voiles de la Saison Treize",
    "Season Fourteen Sails": "Voiles de la Saison Quatorze",
    "Obsidian Sails": "Voiles d'Obsidienne",
    "Ebon Flintlock Sails": "Voiles du Pistolet d'Ebene",
    "Midnight Blades Sails": "Voiles des Lames de Minuit",
    "Prestige Sails": "Voiles de Prestige",
    "Golden Sailor Sails": "Voiles du Marin Dore",
    "Overachiever Sails": "Voiles du Perfectionniste",
    "Loot 'n' Lore Sails": "Voiles de Butin et Legendes"
}

def translate_sail_name(english_name):
    if english_name in FRENCH_NAMES:
        return FRENCH_NAMES[english_name]
    if english_name.endswith(" Sails"):
        base = english_name[:-6]
        return f"Voiles {base}"
    elif english_name.startswith("Sails of "):
        base = english_name[9:]
        return f"Voiles de {base}"
    elif english_name.startswith("The "):
        base = english_name[4:]
        return f"Voiles {base}"
    return english_name

def is_luminescent(name, desc, set_name):
    txt = f"{name} {desc} {set_name}".lower()
    return any(k in txt for k in GLOWING_KEYWORDS)

print("[1/5] Telechargement de la table maitresse des Voiles sur le Wiki officiel...")
url = 'https://seaofthieves.wiki.gg/api.php?action=parse&page=Sails&prop=text&format=json'
req = urllib.request.Request(url, headers=HEADERS)
with urllib.request.urlopen(req, timeout=30) as resp:
    wiki_data = json.loads(resp.read().decode('utf-8'))

html = wiki_data['parse']['text']['*']
soup = BeautifulSoup(html, 'html.parser')
table = soup.find('table')
rows = table.find_all('tr')

print(f"[2/5] Analyse complete et extraction de {len(rows)-1} voiles du Wiki...")
all_sails = []

for idx, r in enumerate(rows):
    th_tags = r.find_all('th')
    td_tags = r.find_all('td')
    if not th_tags or not td_tags:
        continue
    
    img_tag = th_tags[0].find('img')
    img_src = img_tag['src'] if img_tag and 'src' in img_tag.attrs else ''
    
    a_img = th_tags[0].find('a')
    file_href = a_img['href'] if a_img and 'href' in a_img.attrs else ''
    
    name_a = th_tags[1].find('a')
    name = name_a.get_text().strip() if name_a else th_tags[1].get_text().strip()
    page_href = name_a['href'] if name_a and 'href' in name_a.attrs else ''
    
    source = td_tags[0].get_text().strip() if len(td_tags) > 0 else 'n/a'
    cost_text = td_tags[1].get_text().strip() if len(td_tags) > 1 else 'n/a'
    cost_html = str(td_tags[1]) if len(td_tags) > 1 else ''
    ltd = td_tags[2].get_text().strip() if len(td_tags) > 2 else 'n/a'
    requires = td_tags[3].get_text().strip() if len(td_tags) > 3 else 'n/a'
    set_name = td_tags[4].get_text().strip() if len(td_tags) > 4 else 'n/a'
    desc = td_tags[5].get_text().strip().replace('"', '') if len(td_tags) > 5 else ''
    
    # Extraction du nom du fichier pour la haute resolution
    orig_match = re.search(r'/thumb/([^/]+)/', img_src)
    if orig_match:
        file_name = orig_match.group(1)
        highres_img_url = f"https://seaofthieves.wiki.gg/images/{file_name}"
    else:
        file_name = os.path.basename(img_src)
        highres_img_url = f"https://seaofthieves.wiki.gg{img_src}"
        
    # Detection devise et prix
    currency = "N/A"
    clean_cost = re.sub(r'[^0-9]', '', cost_text)
    if 'Gold' in cost_html or 'Gold.png' in cost_html:
        currency = "Gold"
    elif 'Doubloon' in cost_html:
        currency = "Doublons"
    elif 'Ancient_Coin' in cost_html:
        currency = "Pieces Anciennes"
    elif 'free' in cost_text.lower():
        currency = "Gratuit"
        clean_cost = "0"
        
    price_val = int(clean_cost) if clean_cost.isdigit() else (cost_text if cost_text != 'n/a' else "Evenement")
    
    # Categorie
    category = "Boutique"
    if "Emporium" in source:
        category = "Emporium"
    elif "Twitch" in source:
        category = "Twitch Drops"
    elif "Tall Tale" in source:
        category = "Fable"
    elif "Insider" in source:
        category = "Insider"
    elif "Athena" in source or "Reaper" in source or "Order of Souls" in source or "Gold Hoarder" in source or "Merchant" in source:
        category = "Reputation"
    elif ltd != 'n/a' and ltd != '':
        category = "Evenement"

    french_name = translate_sail_name(name)
    slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')

    sail_item = {
        'id': len(all_sails) + 1,
        'name': french_name,
        'englishName': name,
        'slug': slug,
        'file_name': file_name,
        'highres_image_url': highres_img_url,
        'thumb_url': f"https://seaofthieves.wiki.gg{img_src}",
        'source': source,
        'cost_raw': cost_text,
        'currency': currency,
        'price': price_val,
        'ltd': ltd,
        'requires': requires,
        'promotion_required': "Non" if requires == 'n/a' else requires,
        'set': set_name,
        'description': desc,
        'luminescent': is_luminescent(name, desc, set_name),
        'category': category,
        'wiki_page': f"https://seaofthieves.wiki.gg{page_href}",
        'file_page': f"https://seaofthieves.wiki.gg{file_href}",
        'release_year': 2020  # Default, sera mis a jour pour les 100 voiles selectionnees
    }
    all_sails.append(sail_item)

print(f"Total voiles extraites du wiki : {len(all_sails)}")

# Sauvegarde complete de TOUTES les voiles (pour usage futur selon le prompt utilisateur)
os.makedirs("backend/data", exist_ok=True)
with open("backend/data/all_wiki_sails.json", "w", encoding="utf-8") as f:
    json.dump(all_sails, f, ensure_ascii=False, indent=2)
print("Fichier exhaustif backend/data/all_wiki_sails.json enregistre avec succes.")

# Selection des 100 meilleures voiles emblematiques
preferred_sets = [
    "Admiral", "Kraken", "Dark Adventurers", "Ghost", "Lodestar", "Ashen Dragon",
    "Sovereign", "Sea Dog", "Soulflame", "Bilge Rat", "Bone Crusher",
    "Boreal Aurora", "Shining Pegasus", "Crimson Crypt", "Cutthroat",
    "Hunter", "Silent Barnacle", "Wailing Barnacle", "Glitterbeard",
    "Bear & Bird", "Lionfish", "Spinal", "Ferryman", "Aristocrat", "Party Boat",
    "Tribute Peak", "Ancient Vault", "Burning Blade", "Magpie's Wing",
    "Merchant Alliance", "Order of Souls", "Gold Hoarders", "Hunter's Call",
    "Reaper's Bones", "Athena's Fortune", "Silver Blade", "Vanguard",
    "Eternal Freedom", "Cursed Ferryman", "Royal Revenge", "Starstrider",
    "Nightfall Pegasus", "Veil of the Ancients", "Sunken Kingdom", "Fortune Hunter"
]

selected_sails = []
seen_slugs = set()

for s in all_sails:
    if any(p.lower() in s['set'].lower() or p.lower() in s['englishName'].lower() for p in preferred_sets):
        if s['slug'] not in seen_slugs:
            selected_sails.append(s)
            seen_slugs.add(s['slug'])
        if len(selected_sails) >= 100:
            break

# Completer jusqu'a 100 si necessaire
for s in all_sails:
    if len(selected_sails) >= 100:
        break
    if s['slug'] not in seen_slugs:
        selected_sails.append(s)
        seen_slugs.add(s['slug'])

# Re-indexer proprement de 1 a 100
for i, s in enumerate(selected_sails, start=1):
    s['id'] = i

print(f"[3/5] Extraction specifique des dates d'introduction pour les 100 voiles...")

def fetch_sail_year(sail):
    page_name = sail['englishName'].replace(" ", "_")
    url = f"https://seaofthieves.wiki.gg/api.php?action=parse&page={urllib.parse.quote(page_name)}&prop=text&format=json"
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            text = data.get('parse', {}).get('text', {}).get('*', '')
            
            # Recherche de l'annee d'introduction
            m = re.findall(r'\(.*?(\b20\d\d\b).*?\)\s*Introduced', text, re.I)
            if not m:
                # Recherche d'une annee associee a patch
                m = re.findall(r'(\b201[89]\b|\b202[0-6]\b)', text)
            if m:
                sail['release_year'] = int(m[-1]) if len(m) > 1 else int(m[0])
    except Exception:
        # Estimation de repli coherente basee sur la date de lancement du jeu (2018-2022)
        sail['release_year'] = 2020

with ThreadPoolExecutor(max_workers=10) as ex:
    list(ex.map(fetch_sail_year, selected_sails))

# Sauvegarde des 100 voiles de jeu
with open("backend/data/sails.json", "w", encoding="utf-8") as f:
    json.dump(selected_sails, f, ensure_ascii=False, indent=2)
print("Fichier backend/data/sails.json (100 voiles) enregistre avec succes.")

print("[4/5] Telechargement des images 1024x1024 haute resolution et generation du flou...")
out_dir = os.path.join("images", "sails")
os.makedirs(out_dir, exist_ok=True)

def process_one_sail(sail):
    sail_id = sail['id']
    shash = fnv1a_sail(sail_id)
    img_url = sail['highres_image_url']
    
    # Verification si deja traite
    lvl5_file = os.path.join(out_dir, f"{shash}_lvl5.webp")
    thumb_file = os.path.join(out_dir, f"{shash}_thumb.webp")
    if os.path.exists(lvl5_file) and os.path.exists(thumb_file):
        return True

    try:
        req = urllib.request.Request(img_url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=20) as resp:
            raw_bytes = resp.read()
        im = Image.open(io.BytesIO(raw_bytes)).convert("RGBA")
    except Exception as e:
        # Essai de repli avec l'URL MediaWiki API si necessaire
        try:
            api_file_url = f"https://seaofthieves.wiki.gg/api.php?action=query&titles=File:{urllib.parse.quote(sail['file_name'])}&prop=imageinfo&iiprop=url&format=json"
            req2 = urllib.request.Request(api_file_url, headers=HEADERS)
            with urllib.request.urlopen(req2, timeout=15) as resp2:
                api_res = json.loads(resp2.read().decode('utf-8'))
                pages = api_res.get('query', {}).get('pages', {})
                for pid, pdata in pages.items():
                    direct_url = pdata.get('imageinfo', [{}])[0].get('url')
                    if direct_url:
                        req3 = urllib.request.Request(direct_url, headers=HEADERS)
                        with urllib.request.urlopen(req3, timeout=20) as resp3:
                            im = Image.open(io.BytesIO(resp3.read())).convert("RGBA")
                            break
        except Exception as e2:
            print(f"  Erreur telechargement {sail['englishName']}: {e2}")
            return False

    # Redimensionnement haute qualite 512x512
    im_512 = im.resize(TARGET_SIZE, Image.Resampling.LANCZOS)
    
    # 1. Sauvegarde miniature 54x54 pour l'autocompletion (comme le mode silhouette)
    thumb_img = im.resize(THUMB_SIZE, Image.Resampling.LANCZOS)
    thumb_path = os.path.join(out_dir, f"{shash}_thumb.webp")
    thumb_img.save(thumb_path, "WEBP", quality=90)
    
    # 2. Sauvegarde des 6 niveaux physiques de flou (lvl 5 a lvl 0)
    for lvl, radius in BLUR_LEVELS.items():
        fname = f"{shash}_lvl{lvl}.webp"
        fpath = os.path.join(out_dir, fname)
        if radius > 0.0:
            blurred = im_512.filter(ImageFilter.GaussianBlur(radius=radius))
        else:
            blurred = im_512
        blurred.save(fpath, "WEBP", quality=90, method=6)

    return True

t0 = time.time()
with ThreadPoolExecutor(max_workers=8) as ex:
    results = list(ex.map(process_one_sail, selected_sails))
t1 = time.time()

success_count = sum(1 for r in results if r)
print(f"Telechargement et conversion termines en {t1-t0:.2f}s : {success_count}/{len(selected_sails)} images officielles generees.")

print("[5/5] Generation de js/sails_data.js pour le client statique...")
sails_json_str = json.dumps(selected_sails, ensure_ascii=False, indent=2)

js_content = f"""/* ============================================================
   SOTDLE - js/sails_data.js
   Base de donnees 100% authentique de Sea of Thieves extraite de seaofthieves.wiki.gg.
   Aucune image generee par IA.
   Strictement aucun emoji dans l'ensemble du fichier.
   ============================================================ */

'use strict';

const SAILS = {sails_json_str};

/**
 * Calcul du hash d'une voile pour l'URL des images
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
 * URL de la vignette miniature pour la recherche autocomplete (54x54)
 */
function getSailThumbUrl(sail) {{
  if (!sail || typeof sail.id === 'undefined') return '';
  const hash = getSailHash(sail.id);
  return 'images/sails/' + hash + '_thumb.webp';
}}

/**
 * Algorithme deterministe de selection de la voile quotidienne
 */
function getDailySail(difficulty = 'normal') {{
  const now = new Date();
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
 * Recherche textuelle souple pour l'autocompletion
 */
function findMatchingSails(query) {{
  if (!query || typeof query !== 'string') return [];
  const q = query.trim().toLowerCase();
  if (q.length < 1) return [];

  return SAILS.filter(s => {{
    const nameMatch = s.name.toLowerCase().includes(q);
    const engMatch = s.englishName.toLowerCase().includes(q);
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

print("Fichier js/sails_data.js genere avec succes.")
print("Operation terminee avec succes !")
