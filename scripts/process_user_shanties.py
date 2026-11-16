"""
SOTDLE - Script de Traitement Automatique des Fichiers Audio Fournis par l'Utilisateur
Prend les fichiers audio (.mp3, .wav, .flac, .ogg, .m4a) deposes dans raw_shanties/,
les associe automatiquement aux 19 Shanties officielles,
decoupe physiquement les 5 tranches (1s, 3s, 6s, 10s, 20s) avec fondu de sortie,
et met a jour backend/data/shanties.json et js/shanties_data.js.

Strictement aucun emoji dans l'ensemble du fichier.
"""

import os
import sys
import json
import re
import unicodedata
import subprocess
from pathlib import Path

# Localisation FFmpeg
try:
    import imageio_ffmpeg
    FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()
except Exception:
    FFMPEG_EXE = "ffmpeg"

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_DIR_PRIMARY = BASE_DIR / "raw_shanties"
RAW_DIR_SECONDARY = BASE_DIR / "assets" / "audio" / "raw_shanties"
OUTPUT_AUDIO_DIR = BASE_DIR / "assets" / "audio" / "shanties"
SHANTIES_JSON_PATH = BASE_DIR / "backend" / "data" / "shanties.json"
SHANTIES_DATA_JS_PATH = BASE_DIR / "js" / "shanties_data.js"

DURATIONS = [1, 3, 6, 10, 20]

def normalize_text(text: str) -> str:
    if not text:
        return ""
    text = unicodedata.normalize("NFD", text)
    text = re.sub(r"[\u0300-\u036f]", "", text)
    text = text.lower()
    text = re.sub(r"[^a-z0-9]", " ", text)
    return " ".join(text.split())

def clean_file_stem(stem: str) -> str:
    cleaned = stem.lower()
    cleaned = re.sub(r"^([0-9]{1,2}[\s\.\-_]+)+", "", cleaned) # Enleve numeros de piste "01. "
    cleaned = re.sub(r"\b(sea of thieves|sot|shanty|shanties|ost|soundtrack|audio|theme|track|official)\b", " ", cleaned)
    cleaned = re.sub(r"\b(all instruments|ensemble|tous les instruments)\b", " ", cleaned)
    return normalize_text(cleaned)

def slice_audio_file(source_path: Path, dest_dir: Path, base_id: str) -> dict:
    dest_dir.mkdir(parents=True, exist_ok=True)
    audio_paths = {}

    for d in DURATIONS:
        out_filename = f"{base_id}_{d}s.mp3"
        out_path = dest_dir / out_filename

        fade_start = max(0.0, d - 0.15)
        cmd = [
            FFMPEG_EXE,
            "-y",
            "-i", str(source_path),
            "-t", str(d),
            "-af", f"afade=t=out:st={fade_start:.2f}:d=0.15",
            "-c:a", "libmp3lame",
            "-b:a", "192k",
            str(out_path)
        ]

        res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        if res.returncode != 0:
            print(f"  [ERREUR] Echec decoupage {d}s pour {source_path.name}")
        else:
            rel_path = f"assets/audio/shanties/{out_filename}"
            audio_paths[f"try_{len(audio_paths) + 1}"] = rel_path

    return audio_paths

def export_shanties_data_js(shanties: list):
    js_template = f"""/* ============================================================
   SOTDLE - js/shanties_data.js
   Base de donnees des 19 Shanties de Sea of Thieves (Wiki.gg & Compass).
   Strictement aucun emoji dans l'ensemble du fichier.
   ============================================================ */

'use strict';

const SHANTIES_DATA = {json.dumps(shanties, ensure_ascii=False, indent=2)};

/**
 * Selection deterministe de la Shanty quotidienne (Fuseau Paris UTC+2)
 */
function getDailyShanty(offset = 0) {{
  const utc2 = new Date(Date.now() + 2 * 3600000 + offset * 86400000);
  const y = utc2.getUTCFullYear();
  const m = String(utc2.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utc2.getUTCDate()).padStart(2, '0');
  const dateStr = `${{y}}-${{m}}-${{d}}`;
  const seedStr = `sotdle_daily_shanty_${{dateStr}}_2026`;

  let hashVal = 0x811c9dc5;
  for (let i = 0; i < seedStr.length; i++) {{
    hashVal = (hashVal ^ seedStr.charCodeAt(i)) >>> 0;
    hashVal = Math.imul(hashVal, 0x01000193) >>> 0;
  }}

  const index = Math.abs(hashVal) % SHANTIES_DATA.length;
  return SHANTIES_DATA[index];
}}

/**
 * Recherche textuelle pour l autocompletion
 */
function findMatchingShanties(query) {{
  if (!query || typeof query !== 'string') return [];
  const q = query.trim().toLowerCase();
  if (q.length < 1) return [];

  return SHANTIES_DATA.filter(s => {{
    const nameMatch = s.name.toLowerCase().includes(q);
    const frMatch = (s.french_name || '').toLowerCase().includes(q);
    return nameMatch || frMatch;
  }});
}}

if (typeof window !== 'undefined') {{
  window.SHANTIES_DATA = SHANTIES_DATA;
  window.getDailyShanty = getDailyShanty;
  window.findMatchingShanties = findMatchingShanties;
}}

if (typeof module !== 'undefined' && module.exports) {{
  module.exports = {{
    SHANTIES_DATA,
    getDailyShanty,
    findMatchingShanties
  }};
}}
"""
    with open(SHANTIES_DATA_JS_PATH, "w", encoding="utf-8") as f:
        f.write(js_template)
    print(f"[OK] js/shanties_data.js mis a jour avec succes.")

def main():
    print("=" * 70)
    print("SOTDLE - Traitement des Shanties Audio Utilisateur")
    print("=" * 70)

    # 1. Chargement de la base existante
    if not SHANTIES_JSON_PATH.exists():
        print(f"[ERREUR] Base introuvable dans {SHANTIES_JSON_PATH}")
        return

    with open(SHANTIES_JSON_PATH, "r", encoding="utf-8") as f:
        shanties = json.load(f)

    # 2. Repertoire source des fichiers bruts
    raw_dir = RAW_DIR_PRIMARY
    if not raw_dir.exists() or not any(raw_dir.iterdir()):
        if RAW_DIR_SECONDARY.exists() and any(RAW_DIR_SECONDARY.iterdir()):
            raw_dir = RAW_DIR_SECONDARY

    raw_dir.mkdir(parents=True, exist_ok=True)

    # Recherche des fichiers audio
    valid_exts = {".mp3", ".wav", ".flac", ".ogg", ".m4a", ".aac", ".wma"}
    audio_files = [p for p in raw_dir.iterdir() if p.is_file() and p.suffix.lower() in valid_exts]

    if not audio_files:
        print(f"\nAucun fichier audio trouve dans {raw_dir}")
        print(f"Veuillez deposer vos fichiers .mp3 dans le dossier :")
        print(f"  --> {raw_dir}")
        print("\nFichiers attendus :")
        for idx, s in enumerate(shanties, 1):
            fr_txt = f" (FR: {s['french_name']})" if s.get('french_name') != s['name'] else ""
            print(f"  {idx:2d}. {s['slug']}.mp3  -> {s['name']}{fr_txt}")
        print("=" * 70)
        return

    print(f"\n{len(audio_files)} fichier(s) audio detecte(s) dans {raw_dir}.\n")

    # 3. Association des fichiers audio aux shanties
    matched = {} # shanty_id -> Path
    unmatched_files = []

    for file_path in audio_files:
        stem_norm = clean_file_stem(file_path.stem)
        best_match = None
        best_score = 0

        for s in shanties:
            s_name = normalize_text(s["name"])
            s_fr = normalize_text(s.get("french_name", ""))
            s_slug = normalize_text(s["slug"].replace("_", " "))

            # Correspondance exacte
            if stem_norm in (s_name, s_fr, s_slug):
                best_match = s
                best_score = 100
                break

            # Mots-cles specifiques
            keywords = [s_name, s_slug]
            if s_fr:
                keywords.append(s_fr)

            for kw in keywords:
                if kw in stem_norm or stem_norm in kw:
                    score = len(kw)
                    if score > best_score and score >= 4:
                        best_score = score
                        best_match = s

        # Cas particuliers
        if not best_match:
            if "valkyrie" in stem_norm or "walkyrie" in stem_norm:
                best_match = next((s for s in shanties if "valkyries" in s["slug"]), None)
            elif "mer" in stem_norm or "sirene" in stem_norm:
                best_match = next((s for s in shanties if "mer" in s["slug"]), None)
            elif "megalodon" in stem_norm:
                best_match = next((s for s in shanties if "megalodon" in s["slug"]), None)
            elif "kraken" in stem_norm or "beast" in stem_norm or "bete" in stem_norm:
                best_match = next((s for s in shanties if "beast" in s["slug"]), None)
            elif "stitcher" in stem_norm:
                best_match = next((s for s in shanties if "stitcher" in s["slug"]), None)
            elif "grogg" in stem_norm:
                best_match = next((s for s in shanties if "grogg" in s["slug"]), None)
            elif "bosun" in stem_norm:
                best_match = next((s for s in shanties if "bosun" in s["slug"]), None)
            elif "becalmed" in stem_norm or "calme" in stem_norm:
                best_match = next((s for s in shanties if "becalmed" in s["slug"]), None)
            elif "1812" in stem_norm:
                best_match = next((s for s in shanties if "1812" in s["slug"]), None)
            elif "yo ho" in stem_norm or "pirate s life" in stem_norm:
                best_match = next((s for s in shanties if "yo_ho" in s["slug"]), None)
            elif "monkey" in stem_norm:
                best_match = next((s for s in shanties if "monkey" in s["slug"]), None)
            elif "row row" in stem_norm or "rame" in stem_norm:
                best_match = next((s for s in shanties if "row_row" in s["slug"]), None)
            elif "birthday" in stem_norm or "anniversaire" in stem_norm:
                best_match = next((s for s in shanties if "birthday" in s["slug"]), None)
            elif "jolly" in stem_norm or "camarade" in stem_norm:
                best_match = next((s for s in shanties if "jolly" in s["slug"]), None)
            elif "maiden" in stem_norm or "inaugurale" in stem_norm:
                best_match = next((s for s in shanties if "maiden" in s["slug"]), None)
            elif "infernal" in stem_norm or "galop" in stem_norm:
                best_match = next((s for s in shanties if "infernal" in s["slug"]), None)
            elif "seek" in stem_norm or "dead" in stem_norm:
                best_match = next((s for s in shanties if "seek" in s["slug"]), None)
            elif "sail together" in stem_norm or "naviguerons" in stem_norm:
                best_match = next((s for s in shanties if "sail_together" in s["slug"]), None)
            elif "returning" in stem_norm or "reviendront" in stem_norm:
                best_match = next((s for s in shanties if "returning" in s["slug"]), None)

        if best_match:
            matched[best_match["id"]] = (best_match, file_path)
            print(f"[ASSOCIE] {file_path.name} -> {best_match['name']}")
        else:
            unmatched_files.append(file_path)
            print(f"[NON RECONNU] {file_path.name}")

    print(f"\nTotal associe : {len(matched)} / {len(shanties)}")

    # 4. Decoupage et mise a jour des fichiers audio
    updated_count = 0
    for s in shanties:
        s_id = s["id"]
        if s_id in matched:
            _, audio_file = matched[s_id]
            print(f"\nDecoupage en 5 tranches : {s['name']} (source: {audio_file.name})...")
            new_paths = slice_audio_file(audio_file, OUTPUT_AUDIO_DIR, s_id)
            if len(new_paths) == 5:
                s["audio_paths"] = new_paths
                updated_count += 1
                print(f"  [OK] 5 tranches generees avec succes.")
            else:
                print(f"  [ATTENTION] Nombre de tranches incomplet.")

    # 5. Enregistrement des bases de donnees
    if updated_count > 0:
        with open(SHANTIES_JSON_PATH, "w", encoding="utf-8") as f:
            json.dump(shanties, f, ensure_ascii=False, indent=2)
        print(f"\n[OK] {SHANTIES_JSON_PATH} mis a jour avec {updated_count} shanties reelles.")

        export_shanties_data_js(shanties)

    # 6. Resume
    missing = [s for s in shanties if s["id"] not in matched]
    print("\n" + "=" * 70)
    print(f"BILAN DU TRAITEMENT :")
    print(f"  - Shanties traitees et decoupees : {updated_count} / {len(shanties)}")
    if missing:
        print(f"  - Shanties manquantes ({len(missing)}) :")
        for m in missing:
            print(f"      * {m['name']} ({m['slug']}.mp3)")
    if unmatched_files:
        print(f"  - Fichiers non reconnus ({len(unmatched_files)}) :")
        for u in unmatched_files:
            print(f"      * {u.name}")
    print("=" * 70)

if __name__ == "__main__":
    main()

