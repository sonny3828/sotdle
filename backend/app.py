"""
SOTDLE - Backend Securise Anti-Triche du Mode "Devine la voile floutee"
Serveur Flask avec sessions chiffrees, controle strict d'acces aux images et verification cote serveur.
Strictement aucun emoji dans le code ou les reponses.
"""

import os
import time
import json
import random
from datetime import datetime
from flask import Flask, request, jsonify, session, send_file, make_response
from flask_cors import CORS

app = Flask(__name__, static_folder="../", static_url_path="")
app.secret_key = os.environ.get("SOTDLE_SESSION_SECRET", "SOTDLE_SUPER_SECRET_SESSION_KEY_2026_CYBERSEC")

# Configuration de securite des cookies de session
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=False,  # Mettre a True en production derriere HTTPS
    PERMANENT_SESSION_LIFETIME=86400
)

CORS(app, supports_credentials=True)

# Enregistrement du module Shanty (Musique)
try:
    from shanties_api import shanties_bp
    app.register_blueprint(shanties_bp)
except ImportError:
    from .shanties_api import shanties_bp
    app.register_blueprint(shanties_bp)

# Chemins des fichiers de donnees
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
BLURRED_DIR = os.path.join(BASE_DIR, "static", "blurred_sails")
SAILS_JSON_PATH = os.path.join(DATA_DIR, "sails.json")
TOKENS_JSON_PATH = os.path.join(DATA_DIR, "sail_tokens.json")
STATS_JSON_PATH = os.path.join(DATA_DIR, "global_stats.json")

def get_current_date_str():
    utc_now = time.time() + 2 * 3600
    return datetime.utcfromtimestamp(utc_now).strftime("%Y-%m-%d")

def load_global_stats():
    today = get_current_date_str()
    default_stats = {
        "classic": {"games_played": 0, "games_won": 0, "total_completed": 0, "games_today": 0, "last_reset_date": today},
        "silhouette": {"games_played": 0, "games_won": 0, "total_completed": 0, "games_today": 0, "last_reset_date": today},
        "sails": {"games_played": 0, "games_won": 0, "total_completed": 0, "games_today": 0, "last_reset_date": today},
        "shanty": {"games_played": 0, "games_won": 0, "total_completed": 0, "games_today": 0, "last_reset_date": today}
    }
    if os.path.exists(STATS_JSON_PATH):
        try:
            with open(STATS_JSON_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
                for m in ["classic", "silhouette", "sails", "shanty"]:
                    if m not in data:
                        data[m] = {"games_played": 0, "games_won": 0, "total_completed": 0, "games_today": 0, "last_reset_date": today}
                    elif data[m].get("last_reset_date") != today:
                        data[m]["games_played"] = 0
                        data[m]["games_won"] = 0
                        data[m]["games_today"] = 0
                        data[m]["last_reset_date"] = today
                    else:
                        data[m]["games_played"] = data[m].get("games_played", data[m].get("games_today", 0))
                        data[m]["games_won"] = data[m].get("games_won", data[m].get("total_completed", 0))
                        data[m]["games_today"] = data[m]["games_played"]
                        data[m]["total_completed"] = data[m]["games_won"]
                return data
        except Exception:
            return default_stats
    return default_stats

def save_global_stats(stats):
    try:
        os.makedirs(DATA_DIR, exist_ok=True)
        with open(STATS_JSON_PATH, "w", encoding="utf-8") as f:
            json.dump(stats, f, indent=2)
    except Exception:
        pass

# Chargement en memoire des voiles et de l'index des jetons de fichiers
SAILS = []
SAILS_BY_ID = {}
SAILS_BY_NAME = {}
SAIL_TOKENS = {}

def load_data():
    global SAILS, SAILS_BY_ID, SAILS_BY_NAME, SAIL_TOKENS
    if os.path.exists(SAILS_JSON_PATH):
        with open(SAILS_JSON_PATH, "r", encoding="utf-8") as f:
            SAILS = json.load(f)
            SAILS_BY_ID = {s["id"]: s for s in SAILS}
            SAILS_BY_NAME = {s["name"].strip().lower(): s for s in SAILS}
            for s in SAILS:
                if "englishName" in s:
                    SAILS_BY_NAME[s["englishName"].strip().lower()] = s

    if os.path.exists(TOKENS_JSON_PATH):
        with open(TOKENS_JSON_PATH, "r", encoding="utf-8") as f:
            SAIL_TOKENS = json.load(f)

load_data()


def get_daily_sail_id(date_str=None):
    """
    Selectionne de facon deterministe la voile du jour selon la date (UTC+2 / Paris).
    """
    if not date_str:
        utc_now = time.time() + 2 * 3600
        date_str = datetime.utcfromtimestamp(utc_now).strftime("%Y-%m-%d")

    # Pseudo-random hash a partir de la date
    hash_val = 0
    for char in date_str:
        hash_val = (hash_val * 31 + ord(char)) & 0xFFFFFFFF

    sail_ids = sorted(list(SAILS_BY_ID.keys()))
    if not sail_ids:
        return 1
    return sail_ids[hash_val % len(sail_ids)]


def compare_sail_attributes(guess_sail, target_sail):
    """
    Compare les 5 criteres entre la voile proposee et la voile cible pour le Mode Normal.
    """
    # 1. Luminescence
    lum_match = (guess_sail.get("luminescent") == target_sail.get("luminescent"))
    lum_info = {
        "value": "Oui" if guess_sail.get("luminescent") else "Non",
        "status": "correct" if lum_match else "wrong"
    }

    # 2. Promotion requise
    g_promo = guess_sail.get("promotion_required", "Non")
    t_promo = target_sail.get("promotion_required", "Non")
    promo_match = (g_promo.strip().lower() == t_promo.strip().lower())
    promo_info = {
        "value": g_promo,
        "status": "correct" if promo_match else "wrong"
    }

    # 3. Monnaie
    g_curr = guess_sail.get("currency", "N/A")
    t_curr = target_sail.get("currency", "N/A")
    curr_match = (g_curr.strip().lower() == t_curr.strip().lower())
    curr_info = {
        "value": g_curr,
        "status": "correct" if curr_match else "wrong"
    }

    # 4. Prix
    g_price = guess_sail.get("price")
    t_price = target_sail.get("price")
    price_status = "wrong"
    price_dir = "equal"

    if isinstance(g_price, (int, float)) and isinstance(t_price, (int, float)):
        if g_price == t_price:
            price_status = "correct"
            price_dir = "equal"
        elif g_price < t_price:
            price_status = "wrong"
            price_dir = "higher"
        else:
            price_status = "wrong"
            price_dir = "lower"
        display_price = f"{int(g_price):,}".replace(",", " ")
    else:
        # Prix de type evenement / giveaway / concours
        g_str = str(g_price).strip().lower()
        t_str = str(t_price).strip().lower()
        if g_str == t_str:
            price_status = "correct"
            price_dir = "equal"
        else:
            price_status = "wrong"
            price_dir = "equal"
        display_price = str(g_price)

    price_info = {
        "value": display_price,
        "status": price_status,
        "direction": price_dir
    }

    # 5. Date de sortie
    g_date = guess_sail.get("release_date", "2018-03-20")
    t_date = target_sail.get("release_date", "2018-03-20")
    date_status = "wrong"
    date_dir = "equal"

    if g_date == t_date:
        date_status = "correct"
        date_dir = "equal"
    elif g_date < t_date:
        date_status = "wrong"
        date_dir = "newer"
    else:
        date_status = "wrong"
        date_dir = "older"

    date_info = {
        "value": g_date,
        "status": date_status,
        "direction": date_dir
    }

    return {
        "luminescent": lum_info,
        "promotion": promo_info,
        "currency": curr_info,
        "price": price_info,
        "release_date": date_info
    }


# ==============================================================================
# ROUTES API PUBLIQUES
# ==============================================================================

@app.route("/api/sail/list", methods=["GET"])
def get_sails_autocomplete():
    """
    Renvoie EXCLUSIVEMENT la liste alphabetique des noms de voiles pour l'autocompletion.
    Aucune donnee, aucun ID, aucun attribut n'est communique au client.
    """
    names = sorted(list({s["name"] for s in SAILS}))
    return jsonify({
        "success": True,
        "count": len(names),
        "sails": names
    })


@app.route("/api/sail/start", methods=["POST"])
def start_game():
    """
    Initialise une nouvelle partie cote serveur dans la session chiffree.
    """
    data = request.get_json(silent=True) or {}
    mode = data.get("mode", "normal").lower()
    if mode not in ["normal", "hard"]:
        mode = "normal"

    game_type = data.get("type", "daily").lower()
    if game_type == "daily":
        target_id = get_daily_sail_id()
    else:
        target_id = random.choice(list(SAILS_BY_ID.keys()))

    session["target_id"] = target_id
    session["mode"] = mode
    session["game_type"] = game_type
    session["attempts"] = 0
    session["unlocked_level"] = 5  # Niveau de flou maximal au depart
    session["guesses"] = []
    session["game_over"] = False
    session["won"] = False
    session["last_guess_time"] = 0

    return jsonify({
        "success": True,
        "mode": mode,
        "max_attempts": 5,
        "current_attempt": 1,
        "current_blur_level": 5
    })


@app.route("/api/sail/guess", methods=["POST"])
def submit_guess():
    """
    Traite la tentative du joueur.
    Controle anti-triche : verification de session, cadence, validite et limitation a 5 essais.
    """
    target_id = session.get("target_id")
    if not target_id or target_id not in SAILS_BY_ID:
        return jsonify({"success": False, "error": "Aucune partie active. Veuillez initialiser la partie."}), 400

    if session.get("game_over", False):
        return jsonify({"success": False, "error": "Partie deja terminee."}), 400

    # Rate limiting anti-bruteforce (minimum 400ms entre deux requetes)
    now = time.time()
    last_time = session.get("last_guess_time", 0)
    if now - last_time < 0.4:
        return jsonify({"success": False, "error": "Requetes trop rapides. Cadence non autorisee."}), 429
    session["last_guess_time"] = now

    data = request.get_json(silent=True) or {}
    guess_name = (data.get("guess") or "").strip().lower()

    if not guess_name or guess_name not in SAILS_BY_NAME:
        return jsonify({"success": False, "error": "Nom de voile inconnu dans les registres de Sea of Thieves."}), 404

    guess_sail = SAILS_BY_NAME[guess_name]
    target_sail = SAILS_BY_ID[target_id]

    attempts = session.get("attempts", 0) + 1
    session["attempts"] = attempts

    is_win = (guess_sail["id"] == target_sail["id"])
    mode = session.get("mode", "normal")

    if is_win:
        session["won"] = True
        session["game_over"] = True
        session["unlocked_level"] = 0  # Image nette deverouillee
    else:
        if attempts >= 5:
            session["game_over"] = True
            session["won"] = False
            session["unlocked_level"] = 0  # Image nette deverouillee en fin de partie
        else:
            # Progression du flou :
            # Echec 1 (vers essai 2) : niveau 4
            # Echec 2 (vers essai 3) : niveau 3
            # Echec 3 (vers essai 4) : niveau 2
            # Echec 4 (vers essai 5) : niveau 1
            session["unlocked_level"] = max(1, 5 - attempts)

    response_data = {
        "success": True,
        "is_win": is_win,
        "game_over": session["game_over"],
        "attempts_used": attempts,
        "attempts_left": max(0, 5 - attempts),
        "unlocked_blur_level": session["unlocked_level"],
        "guess_name": guess_sail["name"]
    }

    # En Mode Normal : on fournit la ligne de comparaison detaillee
    if mode == "normal":
        comparison = compare_sail_attributes(guess_sail, target_sail)
        response_data["comparison"] = comparison
    else:
        # En Mode Hard : strictement AUCUN indice textuel renvoye par le serveur
        response_data["comparison"] = None

    # Si la partie est finie (victoire ou 5 echecs), on revele les informations completes de la cible
    if session["game_over"]:
        if not session.get("stats_counted", False):
            session["stats_counted"] = True
            try:
                g_stats = load_global_stats()
                today_str = get_current_date_str()
                g_stats["sails"]["games_today"] = g_stats["sails"].get("games_today", 0) + 1
                g_stats["sails"]["total_completed"] = g_stats["sails"].get("total_completed", 0) + 1
                g_stats["sails"]["last_reset_date"] = today_str
                save_global_stats(g_stats)
            except Exception:
                pass

        response_data["target"] = {
            "name": target_sail["name"],
            "englishName": target_sail.get("englishName", ""),
            "luminescent": target_sail.get("luminescent", False),
            "promotion_required": target_sail.get("promotion_required", "Non"),
            "currency": target_sail.get("currency", "N/A"),
            "price": target_sail.get("price", "N/A"),
            "release_date": target_sail.get("release_date", "2018-03-20"),
            "category": target_sail.get("category", "")
        }

    return jsonify(response_data)


@app.route("/api/sail/image", methods=["GET"])
def get_sail_image():
    """
    Distribution securisee des images floutees.
    ANTI-TRICHE CRITIQUE :
    - L'URL est totalement generique (/api/sail/image?level=X).
    - Le serveur controle que le joueur a bien le droit d'acceder au niveau demande.
    - Toute requete frauduleuse pour une image nette (level=0) sans victoire ni 5 echecs renvoie un code 403 FORBIDDEN.
    """
    target_id = session.get("target_id")
    if not target_id or target_id not in SAILS_BY_ID:
        return jsonify({"error": "Aucune session de jeu active."}), 403

    requested_level = request.args.get("level")
    unlocked_level = session.get("unlocked_level", 5)

    if requested_level is None:
        level = unlocked_level
    else:
        try:
            level = int(requested_level)
        except ValueError:
            return jsonify({"error": "Parametre level invalide."}), 400

    # CONTROLE DE SECURITE STRICT
    # Un joueur ne peut pas demander une image plus nette (chiffre inferieur) que ce qu'il a debloque.
    # Ex : si le joueur est au niveau 5, level=4, 3, 2, 1 ou 0 declenche un 403 immediat.
    if level < unlocked_level:
        return jsonify({
            "error": "Acces refuse : niveau d'image non deverouille.",
            "unlocked_level": unlocked_level
        }), 403

    if level not in [0, 1, 2, 3, 4, 5]:
        return jsonify({"error": "Niveau de flou inexistant."}), 400

    # Resolution du fichier via l'index de hachage secret cote serveur
    token = SAIL_TOKENS.get(str(target_id))
    if not token:
        return jsonify({"error": "Asset introuvable sur le serveur."}), 500

    filename = f"{token}_lvl{level}.webp"
    file_path = os.path.join(BLURRED_DIR, filename)

    if not os.path.exists(file_path):
        return jsonify({"error": "Fichier physique indisponible."}), 404

    # Envoi du fichier avec en-tetes anti-mise en cache pour empecher l'inspection dans le cache navigateur
    response = make_response(send_file(file_path, mimetype="image/webp"))
    response.headers["Cache-Control"] = "private, no-store, no-cache, must-revalidate, max-age=0"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


# ==============================================================================
# ROUTES DES STATISTIQUES GLOBALES ANONYMES (SANS AUTHENTIFICATION)
# ==============================================================================

@app.route("/api/stats", methods=["GET"])
def get_global_stats():
    """
    Renvoie les compteurs globaux anonymes pour chaque mode de jeu.
    Aucune donnee utilisateur, aucune session, aucun identifiant personnel.
    """
    stats = load_global_stats()
    save_global_stats(stats)
    return jsonify({
        "success": True,
        "stats": stats
    })


@app.route("/api/stats/game-started", methods=["POST"])
def record_game_started():
    """
    Incremente les parties commencees aujourd'hui pour un mode.
    """
    data = request.get_json(silent=True) or {}
    mode = (data.get("mode") or "").strip().lower()
    valid_modes = ["classic", "silhouette", "sails", "shanty"]
    if mode not in valid_modes:
        return jsonify({"success": False, "error": "Mode de jeu invalide."}), 400

    stats = load_global_stats()
    today = get_current_date_str()
    stats[mode]["games_played"] = stats[mode].get("games_played", 0) + 1
    stats[mode]["games_today"] = stats[mode]["games_played"]
    stats[mode]["last_reset_date"] = today
    save_global_stats(stats)

    return jsonify({
        "success": True,
        "mode": mode,
        "stats": stats[mode]
    })


@app.route("/api/stats/game-ended", methods=["POST"])
@app.route("/api/stats/increment", methods=["POST"])
def increment_global_stats():
    """
    Incremente de facon anonyme les compteurs du mode indique.
    Aucun cookie d'authentification requis, aucun utilisateur identifie.
    """
    data = request.get_json(silent=True) or {}
    mode = (data.get("mode") or "").strip().lower()
    valid_modes = ["classic", "silhouette", "sails", "shanty"]
    if mode not in valid_modes:
        return jsonify({"success": False, "error": "Mode de jeu invalide."}), 400

    is_won = bool(data.get("won", False) or data.get("is_completed", False) or data.get("completed", False))

    stats = load_global_stats()
    today = get_current_date_str()
    if is_won:
        stats[mode]["games_won"] = stats[mode].get("games_won", 0) + 1
        stats[mode]["total_completed"] = stats[mode]["games_won"]

    stats[mode]["last_reset_date"] = today
    save_global_stats(stats)

    return jsonify({
        "success": True,
        "mode": mode,
        "stats": stats[mode]
    })


# ==============================================================================
# SERVEUR STATIQUE POUR DEVELOPPEMENT LOCAL
# ==============================================================================

@app.route("/")
def serve_index():
    return send_file(os.path.join(BASE_DIR, "..", "index.html"))

@app.route("/sails.html")
def serve_sails_page():
    return send_file(os.path.join(BASE_DIR, "..", "sails.html"))

@app.route("/shanty.html")
def serve_shanty_page():
    return send_file(os.path.join(BASE_DIR, "..", "shanty.html"))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"[SERVEUR] Sotdle Voiles Floutees en execution sur le port {port}...")
    app.run(host="127.0.0.1", port=port, debug=False)
