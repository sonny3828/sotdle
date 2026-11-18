# -*- coding: utf-8 -*-
"""
SOTDLE - backend/shanties_api.py
API securisee et anti-triche pour le mode "Devine la Shanty (Musique)".
- Sessions chiffrees Flask
- Verification stricte des requetes audio cote serveur (Controle d'acces HTTP 403)
- Rate limiting anti-bruteforce (minimum 400ms entre soumissions)
- Decoupage physique des fichiers audio pour empecher l'inspection Network
- Strictement aucun emoji dans l'ensemble du code et des reponses
"""

import os
import json
import time
import unicodedata
from datetime import datetime
from flask import Blueprint, request, jsonify, session, send_file, make_response

shanties_bp = Blueprint('shanties', __name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)
DATA_PATH = os.path.join(BASE_DIR, "data", "shanties.json")

DURATIONS = [1, 3, 6, 10, 20]

SHANTIES = []
SHANTIES_BY_ID = {}
SHANTIES_LOOKUP = {}

def normalize_text(text):
    if not text:
        return ""
    nfd = unicodedata.normalize('NFD', text)
    return ''.join(c for c in nfd if unicodedata.category(c) != 'Mn').lower().strip()

def load_shanties():
    global SHANTIES, SHANTIES_BY_ID, SHANTIES_LOOKUP
    if os.path.exists(DATA_PATH):
        with open(DATA_PATH, "r", encoding="utf-8") as f:
            SHANTIES = json.load(f)
            SHANTIES_BY_ID = {s["id"]: s for s in SHANTIES}
            SHANTIES_LOOKUP = {}
            for s in SHANTIES:
                norm_en = normalize_text(s["name"])
                norm_fr = normalize_text(s.get("french_name", s["name"]))
                SHANTIES_LOOKUP[norm_en] = s
                SHANTIES_LOOKUP[norm_fr] = s

load_shanties()

def get_daily_shanty():
    """
    Selectionne de facon deterministe la Shanty du jour selon le fuseau de Paris (UTC+2).
    """
    utc2_timestamp = time.time() + 2 * 3600
    date_str = datetime.utcfromtimestamp(utc2_timestamp).strftime("%Y-%m-%d")
    
    seed_str = f"sotdle_daily_shanty_{date_str}_2026"
    hash_val = 0x811c9dc5
    for ch in seed_str:
        hash_val = (hash_val ^ ord(ch)) & 0xFFFFFFFF
        hash_val = (hash_val * 0x01000193) & 0xFFFFFFFF
    
    index = abs(hash_val) % len(SHANTIES) if SHANTIES else 0
    return SHANTIES[index]

# ==============================================================================
# ENDPOINTS PUBLICS
# ==============================================================================

@shanties_bp.route("/api/shanty/list", methods=["GET"])
def get_shanty_list():
    """
    Renvoie EXCLUSIVEMENT la liste alphabetique des noms de shanties (FR & EN).
    Controle anti-triche : aucun ID, aucun chemin audio, aucun hash n'est communique.
    """
    if not SHANTIES:
        load_shanties()

    items = []
    seen = set()
    for s in SHANTIES:
        en_name = s["name"]
        fr_name = s.get("french_name", en_name)
        if en_name not in seen:
            items.append({"name": en_name, "french_name": fr_name})
            seen.add(en_name)

    items.sort(key=lambda x: x["name"])
    return jsonify({
        "success": True,
        "count": len(items),
        "shanties": items
    })

@shanties_bp.route("/api/shanty/start", methods=["POST"])
def start_shanty_game():
    """
    Initialise ou reprend la session de jeu chiffree.
    """
    if not SHANTIES:
        load_shanties()

    data = request.get_json(silent=True) or {}
    game_mode = data.get("mode", "daily").lower()

    if game_mode == "daily":
        target = get_daily_shanty()
    else:
        import random
        target = random.choice(SHANTIES) if SHANTIES else None

    if not target:
        return jsonify({"success": False, "error": "Aucune Shanty chargee sur le serveur."}), 500

    # Verification si une partie quotidienne est deja en cours dans la session
    session_target = session.get("shanty_target_id")
    if game_mode == "daily" and session_target == target["id"]:
        attempt = session.get("shanty_attempt", 1)
        unlocked_try = session.get("shanty_unlocked_try", 1)
        guesses = session.get("shanty_guesses", [])
        game_over = session.get("shanty_game_over", False)
        won = session.get("shanty_won", False)
    else:
        attempt = 1
        unlocked_try = 1
        guesses = []
        game_over = False
        won = False
        session["shanty_target_id"] = target["id"]
        session["shanty_mode"] = game_mode
        session["shanty_attempt"] = attempt
        session["shanty_unlocked_try"] = unlocked_try
        session["shanty_guesses"] = guesses
        session["shanty_game_over"] = game_over
        session["shanty_won"] = won
        session["shanty_last_time"] = 0

    duration = DURATIONS[unlocked_try - 1]

    resp_data = {
        "success": True,
        "mode": game_mode,
        "current_attempt": attempt,
        "max_attempts": 5,
        "unlocked_try": unlocked_try,
        "unlocked_duration": duration,
        "durations": DURATIONS,
        "guesses": guesses,
        "game_over": game_over,
        "won": won
    }

    if game_over:
        resp_data["target"] = {
            "name": target["name"],
            "french_name": target.get("french_name", target["name"]),
            "source": target.get("source", "Default item"),
            "requires": target.get("requires", "n/a"),
            "icon_path": target.get("icon_path", "")
        }

    return jsonify(resp_data)

@shanties_bp.route("/api/shanty/audio", methods=["GET"])
def get_shanty_audio():
    """
    Distribution physique securisee du flux audio anti-triche.
    CONTROLES DE SECURITE :
    1. Verification de la session de jeu active.
    2. Verification des droits : l'utilisateur ne peut demander que le niveau (try)
       qu'il a debloque (1 a 5). Toute requete frauduleuse pour un palier superieur
       (ex: tenter de recuperer le fichier 20s au 1er essai) renvoie un code 403 FORBIDDEN.
    3. Le fichier physique envoye ne contient STRICTEMENT que la duree debloquee
       (1s, 3s, 6s, 10s ou 20s). Aucune donnee audio ulterieure n'est presente dans le payload.
    4. En-tetes anti-mise en cache pour empecher le stockage dans le cache du navigateur.
    """
    target_id = session.get("shanty_target_id")
    if not target_id or target_id not in SHANTIES_BY_ID:
        return jsonify({"error": "Acces refuse : Aucune session de jeu active."}), 403

    unlocked_try = session.get("shanty_unlocked_try", 1)
    game_over = session.get("shanty_game_over", False)

    req_try = request.args.get("try")
    if req_try is None:
        try_lvl = unlocked_try
    else:
        try:
            try_lvl = int(req_try)
        except ValueError:
            return jsonify({"error": "Parametre try invalide."}), 400

    # CONTROLE CRITIQUE ANTI-TRICHE
    if not game_over and try_lvl > unlocked_try:
        return jsonify({
            "error": "Acces refuse : Ce palier audio n'est pas encore debloque.",
            "unlocked_try": unlocked_try
        }), 403

    if try_lvl < 1 or try_lvl > 5:
        return jsonify({"error": "Palier audio inexistant."}), 400

    target = SHANTIES_BY_ID[target_id]
    rel_path = target["audio_paths"].get(f"try_{try_lvl}")
    if not rel_path:
        return jsonify({"error": "Chemin audio introuvable."}), 404

    abs_path = os.path.join(ROOT_DIR, rel_path.replace("/", os.sep))
    if not os.path.exists(abs_path):
        return jsonify({"error": "Fichier audio physique manquant sur le serveur."}), 404

    response = make_response(send_file(abs_path, mimetype="audio/mpeg"))
    response.headers["Cache-Control"] = "private, no-store, no-cache, must-revalidate, max-age=0"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response

@shanties_bp.route("/api/shanty/guess", methods=["POST"])
def submit_shanty_guess():
    """
    Valide la proposition de Shanty du joueur.
    Anti-bruteforce (400ms minimum) et securite cote serveur.
    """
    target_id = session.get("shanty_target_id")
    if not target_id or target_id not in SHANTIES_BY_ID:
        return jsonify({"success": False, "error": "Aucune session de jeu active."}), 400

    if session.get("shanty_game_over", False):
        return jsonify({"success": False, "error": "Partie deja terminee."}), 400

    # Rate limiting anti-bruteforce (400ms)
    now = time.time()
    last_time = session.get("shanty_last_time", 0)
    if now - last_time < 0.4:
        return jsonify({"success": False, "error": "Requetes trop rapides. Ralentissez, marin."}), 429
    session["shanty_last_time"] = now

    data = request.get_json(silent=True) or {}
    guess_raw = (data.get("guess") or "").strip()
    norm_guess = normalize_text(guess_raw)

    if not norm_guess or norm_guess not in SHANTIES_LOOKUP:
        return jsonify({"success": False, "error": "Nom de Shanty inconnu dans les registres de Sea of Thieves."}), 404

    guessed_shanty = SHANTIES_LOOKUP[norm_guess]
    target_shanty = SHANTIES_BY_ID[target_id]

    guesses = session.get("shanty_guesses", [])
    for g in guesses:
        if not g.get("skipped") and g.get("name") == guessed_shanty["name"]:
            return jsonify({"success": False, "error": "Cette Shanty a deja ete proposee lors de cette partie."}), 400

    current_attempt = session.get("shanty_attempt", 1)
    is_win = (guessed_shanty["id"] == target_shanty["id"])

    guess_record = {
        "attempt": current_attempt,
        "name": guessed_shanty["name"],
        "french_name": guessed_shanty.get("french_name", guessed_shanty["name"]),
        "icon_path": guessed_shanty.get("icon_path", ""),
        "skipped": False,
        "correct": is_win
    }
    guesses.append(guess_record)
    session["shanty_guesses"] = guesses

    if is_win:
        session["shanty_won"] = True
        session["shanty_game_over"] = True
        session["shanty_unlocked_try"] = 5  # Audio complet 20s debloque
    else:
        if current_attempt >= 5:
            session["shanty_won"] = False
            session["shanty_game_over"] = True
            session["shanty_unlocked_try"] = 5  # Audio complet debloque en fin de partie
        else:
            session["shanty_attempt"] = current_attempt + 1
            session["shanty_unlocked_try"] = current_attempt + 1

    next_try = session.get("shanty_unlocked_try", 1)
    duration = DURATIONS[next_try - 1]

    resp_data = {
        "success": True,
        "correct": is_win,
        "game_over": session["shanty_game_over"],
        "won": session["shanty_won"],
        "current_attempt": session["shanty_attempt"],
        "unlocked_try": next_try,
        "unlocked_duration": duration,
        "guess": guess_record,
        "guesses": guesses
    }

    if session["shanty_game_over"]:
        if not session.get("shanty_stats_counted", False):
            session["shanty_stats_counted"] = True
            try:
                stats_file = os.path.join(BASE_DIR, "data", "global_stats.json")
                today_str = datetime.utcfromtimestamp(time.time() + 2 * 3600).strftime("%Y-%m-%d")
                stats_data = {}
                if os.path.exists(stats_file):
                    with open(stats_file, "r", encoding="utf-8") as f:
                        stats_data = json.load(f)
                if "shanty" not in stats_data:
                    stats_data["shanty"] = {"total_completed": 0, "games_today": 0, "last_reset_date": today_str}
                if stats_data["shanty"].get("last_reset_date") != today_str:
                    stats_data["shanty"]["games_today"] = 0
                    stats_data["shanty"]["last_reset_date"] = today_str
                stats_data["shanty"]["games_today"] = stats_data["shanty"].get("games_today", 0) + 1
                stats_data["shanty"]["total_completed"] = stats_data["shanty"].get("total_completed", 0) + 1
                with open(stats_file, "w", encoding="utf-8") as f:
                    json.dump(stats_data, f, indent=2)
            except Exception:
                pass

        resp_data["target"] = {
            "name": target_shanty["name"],
            "french_name": target_shanty.get("french_name", target_shanty["name"]),
            "source": target_shanty.get("source", "Default item"),
            "requires": target_shanty.get("requires", "n/a"),
            "icon_path": target_shanty.get("icon_path", "")
        }

    return jsonify(resp_data)

@shanties_bp.route("/api/shanty/skip", methods=["POST"])
def skip_shanty_attempt():
    """
    Passe l'essai en cours (Skip) sans proposer de Shanty.
    Compte comme un echec et debloque le palier de duree superieur.
    """
    target_id = session.get("shanty_target_id")
    if not target_id or target_id not in SHANTIES_BY_ID:
        return jsonify({"success": False, "error": "Aucune session de jeu active."}), 400

    if session.get("shanty_game_over", False):
        return jsonify({"success": False, "error": "Partie deja terminee."}), 400

    current_attempt = session.get("shanty_attempt", 1)
    target_shanty = SHANTIES_BY_ID[target_id]

    guesses = session.get("shanty_guesses", [])
    skip_record = {
        "attempt": current_attempt,
        "name": "Passe",
        "french_name": "Passé",
        "icon_path": "",
        "skipped": True,
        "correct": False
    }
    guesses.append(skip_record)
    session["shanty_guesses"] = guesses

    if current_attempt >= 5:
        session["shanty_won"] = False
        session["shanty_game_over"] = True
        session["shanty_unlocked_try"] = 5
    else:
        session["shanty_attempt"] = current_attempt + 1
        session["shanty_unlocked_try"] = current_attempt + 1

    next_try = session.get("shanty_unlocked_try", 1)
    duration = DURATIONS[next_try - 1]

    resp_data = {
        "success": True,
        "correct": False,
        "game_over": session["shanty_game_over"],
        "won": session["shanty_won"],
        "current_attempt": session["shanty_attempt"],
        "unlocked_try": next_try,
        "unlocked_duration": duration,
        "guess": skip_record,
        "guesses": guesses
    }

    if session["shanty_game_over"]:
        if not session.get("shanty_stats_counted", False):
            session["shanty_stats_counted"] = True
            try:
                stats_file = os.path.join(BASE_DIR, "data", "global_stats.json")
                today_str = datetime.utcfromtimestamp(time.time() + 2 * 3600).strftime("%Y-%m-%d")
                stats_data = {}
                if os.path.exists(stats_file):
                    with open(stats_file, "r", encoding="utf-8") as f:
                        stats_data = json.load(f)
                if "shanty" not in stats_data:
                    stats_data["shanty"] = {"total_completed": 0, "games_today": 0, "last_reset_date": today_str}
                if stats_data["shanty"].get("last_reset_date") != today_str:
                    stats_data["shanty"]["games_today"] = 0
                    stats_data["shanty"]["last_reset_date"] = today_str
                stats_data["shanty"]["games_today"] = stats_data["shanty"].get("games_today", 0) + 1
                stats_data["shanty"]["total_completed"] = stats_data["shanty"].get("total_completed", 0) + 1
                with open(stats_file, "w", encoding="utf-8") as f:
                    json.dump(stats_data, f, indent=2)
            except Exception:
                pass

        resp_data["target"] = {
            "name": target_shanty["name"],
            "french_name": target_shanty.get("french_name", target_shanty["name"]),
            "source": target_shanty.get("source", "Default item"),
            "requires": target_shanty.get("requires", "n/a"),
            "icon_path": target_shanty.get("icon_path", "")
        }

    return jsonify(resp_data)

