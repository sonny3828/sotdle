import os
import json
from PIL import Image, ImageFilter, ImageDraw

def fnv1a_sail(sail_id):
    s = f"sotdle_sails_{sail_id}_2026"
    h = 0x811c9dc5
    for ch in s:
        h = (h ^ ord(ch)) & 0xFFFFFFFF
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"v_{h:08x}"

BLUR_LEVELS = {
    5: 45.0,  # Tentative 1 : Flou maximal
    4: 30.0,  # Tentative 2 : Flou lourd
    3: 18.0,  # Tentative 3 : Flou moyen
    2: 9.0,   # Tentative 4 : Flou modere
    1: 3.5,   # Tentative 5 : Flou leger
    0: 0.0    # Victoire / Révélation : Nette
}

TARGET_SIZE = (512, 512)

out_dir = os.path.join("images", "sails")
os.makedirs(out_dir, exist_ok=True)

with open("backend/data/sails.json", "r", encoding="utf-8") as f:
    sails = json.load(f)

print(f"Building static sails into {out_dir} for {len(sails)} items...")

# Creation d'une image synthetique de voile pour chaque item
for idx, sail in enumerate(sails, start=1):
    sail_id = sail["id"]
    name = sail["name"]
    shash = fnv1a_sail(sail_id)

    # Creation d'un design pirate stylise propre a chaque voile
    # Utilisation des couleurs thematiques de la voile (or, vert spectral, sombre, etc.)
    is_lum = sail.get("luminescent", False)
    curr = sail.get("currency", "Gold")
    
    # Palette dynamique
    if is_lum:
        bg_col = (10, 24, 28, 255)
        sail_col = (20, 65, 75, 255)
        accent_col = (70, 240, 210, 255)
    elif curr == "Pieces Anciennes":
        bg_col = (28, 14, 30, 255)
        sail_col = (60, 25, 65, 255)
        accent_col = (230, 180, 255, 255)
    elif curr == "Doublons":
        bg_col = (14, 25, 20, 255)
        sail_col = (25, 55, 45, 255)
        accent_col = (65, 205, 140, 255)
    else:
        bg_col = (16, 22, 30, 255)
        sail_col = (38, 52, 70, 255)
        accent_col = (212, 168, 67, 255)

    img = Image.new("RGBA", TARGET_SIZE, bg_col)
    draw = ImageDraw.Draw(img)

    # Toile de voile bombee par le vent
    poly = [(110, 70), (402, 100), (370, 430), (140, 460)]
    draw.polygon(poly, fill=sail_col, outline=accent_col, width=5)

    # Coutures de voilerie Sea of Thieves
    draw.line([(180, 80), (195, 450)], fill=accent_col, width=2)
    draw.line([(256, 85), (256, 445)], fill=accent_col, width=3)
    draw.line([(332, 92), (318, 438)], fill=accent_col, width=2)

    # Vergue de mat en bois de navire
    draw.line([(80, 65), (432, 95)], fill=(85, 50, 25, 255), width=10)

    # Embleme central pirate (Crane / Blason)
    draw.ellipse([(226, 210), (286, 275)], fill=accent_col)
    draw.ellipse([(236, 230), (250, 248)], fill=sail_col)
    draw.ellipse([(262, 230), (276, 248)], fill=sail_col)
    draw.rectangle([(244, 260), (268, 278)], fill=sail_col)

    # Nom de la voile
    draw.text((256, 340), name[:22], fill=accent_col, anchor="mm")

    # Generation des 6 niveaux WebP physiques
    for lvl, radius in BLUR_LEVELS.items():
        fname = f"{shash}_lvl{lvl}.webp"
        fpath = os.path.join(out_dir, fname)
        if radius > 0.0:
            blurred = img.filter(ImageFilter.GaussianBlur(radius=radius))
        else:
            blurred = img
        blurred.save(fpath, "WEBP", quality=90, method=6)

print(f"All 600 static sail images generated in {out_dir} successfully!")

