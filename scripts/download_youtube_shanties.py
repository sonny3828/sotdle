"""
SOTDLE - Telechargement Automatique des Shanties Authentiques sans Lyrics (YouTube)
Telecharge les versions officielles 'Full Band / All Instruments' (uniquement
les instruments pirates en jeu, sans paroles ni voix) pour les 19 Shanties.

Strictement aucun emoji dans l'ensemble du fichier.
"""

import sys
import json
import subprocess
from pathlib import Path

try:
    import yt_dlp
    import imageio_ffmpeg
    FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()
except ImportError:
    print("[ERREUR] Dependances manquantes. Installez yt-dlp et imageio-ffmpeg.")
    sys.exit(1)

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = BASE_DIR / "raw_shanties"
SHANTIES_JSON_PATH = BASE_DIR / "backend" / "data" / "shanties.json"

SHANTIES_SEARCH_QUERIES = {
    "1812": "Sea of Thieves 1812 Full Band All Instruments",
    "ballad_of_the_mer": "Ballad Of The Mer Full Band 8-man Sea of Thieves Shanties All Instruments",
    "becalmed": "Becalmed Full Band 8-man Sea of Thieves Shanties All Instruments",
    "bosun_bill": "Bosun Bill Full Band 8-man Sea of Thieves Shanties All Instruments",
    "grogg_mayles": "Grogg Mayles Full Band 8-man Sea of Thieves Shanties All Instruments",
    "happy_birthday": "Sea of Thieves Happy Birthday shanty Full Band all instruments",
    "infernal_galop": "Infernal Galop Full Band 8-man Sea of Thieves Shanties",
    "jolly_good_fellow": "Jolly Good Fellow Full Band 8-man Sea of Thieves Shanties",
    "maiden_voyage": "Maiden Voyage Full Band 8-man Sea of Thieves Shanties All Instruments",
    "monkey_island_shanty": "Sea of Thieves Monkey Island shanty full band all instruments",
    "ride_of_the_valkyries": "Ride of the Valkyries Full Band 8-man Sea of Thieves Shanties",
    "row_row_row_your_boat": "Row Row Row Your Boat Full Band 8-man Sea of Thieves Shanties All Instruments",
    "seek_the_dead": "Seek the Dead Full Band 8-man Sea of Thieves Shanties",
    "stitcher_s_sorrow": "Stitcher's Sorrow Full Band 8-man Sea of Thieves Shanties",
    "summon_the_beast": "Summon the Beast Full Band 8-man Sea of Thieves Shanties",
    "summon_the_megalodon": "Summon the Megalodon Full Band 8-man Sea of Thieves Shanties All Instruments",
    "we_shall_sail_together": "We Shall Sail Together Full Band 8-man Sea of Thieves Shanties Legend Song",
    "who_shall_not_be_returning": "Who Shall Not Be Returning Full Band 8-man Sea of Thieves Shanties",
    "yo_ho_a_pirate_s_life": "Yo Ho A Pirate's Life Full Band 8-man Sea of Thieves Shanties"
}

def download_shanty(slug: str, query: str, out_path: Path):
    out_template = str(out_path.parent / (out_path.stem + '.%(ext)s'))
    ydl_opts = {
        'format': 'bestaudio/best',
        'ffmpeg_location': FFMPEG_EXE,
        'postprocessors': [{
            'key': 'FFmpegExtractAudio',
            'preferredcodec': 'mp3',
            'preferredquality': '192',
        }],
        'outtmpl': out_template,
        'quiet': False,
        'noplaylist': True,
        'default_search': 'ytsearch3',
        'socket_timeout': 35,
        'retries': 5,
        'fragment_retries': 5,
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        try:
            res = ydl.extract_info(f"ytsearch3:{query}", download=False)
            entries = res.get('entries', [])
            if not entries:
                return False, "Aucun resultat trouve"

            chosen = None
            for e in entries:
                title = e.get('title', '').lower()
                if 'lyrics' not in title and 'vocal' not in title and 'paroles' not in title:
                    chosen = e
                    break

            if not chosen:
                chosen = entries[0]

            for attempt in range(3):
                try:
                    ydl.download([chosen['webpage_url']])
                    return True, chosen.get('title')
                except Exception as err:
                    print(f"        [RETRY {attempt+1}/3] {err}", flush=True)
                    import time
                    time.sleep(2)
            return False, "Echec apres 3 tentatives"
        except Exception as e:
            return False, str(e)

def main():
    print("=" * 70)
    print("SOTDLE - Telechargement des Shanties sans Lyrics depuis YouTube")
    print("=" * 70)

    RAW_DIR.mkdir(parents=True, exist_ok=True)

    with open(SHANTIES_JSON_PATH, "r", encoding="utf-8") as f:
        shanties = json.load(f)

    success_count = 0

    for idx, s in enumerate(shanties, 1):
        slug = s["slug"]
        query = SHANTIES_SEARCH_QUERIES.get(slug, f"Sea of Thieves {s['name']} full band all instruments")
        dest_file = RAW_DIR / f"{slug}.mp3"

        if dest_file.exists() and dest_file.stat().st_size > 100000:
            print(f"[{idx:2d}/19] Deja present : {s['name']} -> {dest_file.name}", flush=True)
            success_count += 1
            continue

        print(f"[{idx:2d}/19] Telechargement : {s['name']}...", flush=True)
        ok, title = download_shanty(slug, query, dest_file)
        if ok:
            print(f"        [OK] {title}", flush=True)
            success_count += 1
        else:
            print(f"        [ERREUR] {title}", flush=True)

    print(f"\nTelechargement termine : {success_count} / {len(shanties)} shanties dans {RAW_DIR}", flush=True)

    # Lancement du decoupage
    if success_count > 0:
        print("\nLancement du decoupage physique securise...", flush=True)
        subprocess.run([sys.executable, "-u", str(BASE_DIR / "scripts" / "process_user_shanties.py")])

if __name__ == "__main__":
    main()

