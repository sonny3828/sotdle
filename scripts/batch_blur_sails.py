"""
SOTDLE - Script Batch Unique de Generation des Voiles Floutees (Pillow / WebP)
Genere 5 niveaux de flou physique par voile avec nom de fichier hashe / chiffre neutre.
Prevu pour traiter jusqu'a plus de 1000 voiles en batch local.
"""

import os
import sys
import json
import hmac
import hashlib
import argparse
from PIL import Image, ImageFilter, ImageDraw, ImageFont

# Sel cryptographique pour generer les tokens de fichiers irreversibles
DEFAULT_SALT = "SOTDLE_SECRET_SAILS_VAULT_2026_ANTI_CHEAT_SALT"

BLUR_LEVELS = {
    5: 45.0,  # Tentative 1 : Flou maximal
    4: 30.0,  # Tentative 2 : Flou lourd
    3: 18.0,  # Tentative 3 : Flou moyen
    2: 9.0,   # Tentative 4 : Flou modere
    1: 3.5,   # Tentative 5 : Flou leger
    0: 0.0    # Victoire / Defaite : Image nette originale
}

TARGET_SIZE = (512, 512)


def compute_sail_token(sail_id, salt=DEFAULT_SALT):
    """
    Genere un token hexadecimal de 16 caracteres a partir de l'identifiant de la voile.
    Empeche quiconque de deviner le nom ou l'ID de la voile a partir du nom de fichier.
    """
    key = salt.encode("utf-8")
    msg = str(sail_id).encode("utf-8")
    digest = hmac.new(key, msg, hashlib.sha256).hexdigest()
    return digest[:16]


def create_placeholder_sail(name, english_name):
    """
    Cree une image synthetique de voile si le fichier brut n'est pas encore telecharge.
    Permet au developpeur de tester l'integralite du pipeline sans attendre 1000 telechargements.
    """
    img = Image.new("RGBA", TARGET_SIZE, (16, 26, 38, 255))
    draw = ImageDraw.Draw(img)

    # Dessin d'un cadre et d'une forme de voile triangulaire / carree Sea of Thieves
    poly = [(120, 60), (392, 90), (360, 420), (150, 450)]
    draw.polygon(poly, fill=(28, 48, 70, 255), outline=(212, 168, 67, 255), width=4)

    # Vergue de mat (bois)
    draw.line([(90, 55), (420, 85)], fill=(92, 58, 33, 255), width=8)

    # Texte simple sur le placeholder
    draw.text((256, 240), "VOILE SOT", fill=(212, 168, 67, 255), anchor="mm")
    draw.text((256, 270), name[:22], fill=(230, 230, 230, 255), anchor="mm")

    return img


def find_raw_image(raw_dir, slug, sail_id):
    """
    Recherche l'image source dans le dossier brut selon differentes extensions et conventions.
    """
    candidates = [
        f"{slug}.webp",
        f"{slug}.png",
        f"{slug}.jpg",
        f"{slug}.jpeg",
        f"{sail_id}.webp",
        f"{sail_id}.png",
        f"{sail_id}.jpg"
    ]
    for c in candidates:
        full_path = os.path.join(raw_dir, c)
        if os.path.exists(full_path):
            return full_path
    return None


def process_sail(sail, raw_dir, output_dir, token, dry_run=False):
    """
    Charge l'image source, applique les 5 niveaux de flou et exporte les versions WebP.
    """
    sail_id = sail["id"]
    slug = sail.get("slug", f"sail-{sail_id}")
    name = sail.get("name", "Voile")
    english_name = sail.get("englishName", "Sail")

    raw_path = find_raw_image(raw_dir, slug, sail_id)

    if raw_path:
        src_img = Image.open(raw_path).convert("RGBA")
        src_img = src_img.resize(TARGET_SIZE, Image.Resampling.LANCZOS)
    else:
        # Fallback automatique sur une voile de test
        src_img = create_placeholder_sail(name, english_name)

    if dry_run:
        return True

    for level, radius in BLUR_LEVELS.items():
        out_filename = f"{token}_lvl{level}.webp"
        out_filepath = os.path.join(output_dir, out_filename)

        if radius > 0.0:
            blurred = src_img.filter(ImageFilter.GaussianBlur(radius=radius))
        else:
            blurred = src_img

        blurred.save(out_filepath, "WEBP", quality=85, method=6)

    return True


def run_batch(raw_dir, output_dir, data_file, salt=DEFAULT_SALT, dry_run=False):
    """
    Point d'entree du traitement batch.
    """
    if not os.path.exists(data_file):
        print(f"[ERREUR] Fichier de donnees introuvable : {data_file}")
        sys.exit(1)

    os.makedirs(output_dir, exist_ok=True)
    os.makedirs(raw_dir, exist_ok=True)

    with open(data_file, "r", encoding="utf-8") as f:
        sails = json.load(f)

    print(f"[BATCH] Debut du traitement pour {len(sails)} voiles...")
    print(f"[BATCH] Dossier source : {raw_dir}")
    print(f"[BATCH] Dossier sortie : {output_dir}")

    token_mapping = {}
    processed_count = 0

    for idx, sail in enumerate(sails, start=1):
        sail_id = sail["id"]
        token = compute_sail_token(sail_id, salt=salt)
        token_mapping[str(sail_id)] = token

        process_sail(sail, raw_dir, output_dir, token, dry_run=dry_run)
        processed_count += 1

        if idx % 20 == 0 or idx == len(sails):
            print(f"[BATCH] Progression : {idx}/{len(sails)} voiles traitees.")

    # Sauvegarde de la table de correspondance secrete utilisee uniquement par le Backend
    token_file = os.path.join(os.path.dirname(data_file), "sail_tokens.json")
    with open(token_file, "w", encoding="utf-8") as f:
        json.dump(token_mapping, f, indent=2)

    total_files = processed_count * len(BLUR_LEVELS)
    print(f"[BATCH] Termine avec succes. {total_files} images WebP generees.")
    print(f"[BATCH] Index de jetons secret enregistre dans : {token_file}")


def main():
    parser = argparse.ArgumentParser(description="Traitement batch de floutage des voiles Sea of Thieves")
    parser.add_argument("--raw-dir", default="images/sails_raw", help="Dossier contenant les images sources")
    parser.add_argument("--output-dir", default="backend/static/blurred_sails", help="Dossier de sortie des WebP")
    parser.add_argument("--data-file", default="backend/data/sails.json", help="Fichier JSON des voiles")
    parser.add_argument("--salt", default=DEFAULT_SALT, help="Cle de hachage secrete")
    parser.add_argument("--dry-run", action="store_true", help="Simuler sans ecrire les fichiers")

    args = parser.parse_args()
    run_batch(
        raw_dir=args.raw_dir,
        output_dir=args.output_dir,
        data_file=args.data_file,
        salt=args.salt,
        dry_run=args.dry_run
    )


if __name__ == "__main__":
    main()

