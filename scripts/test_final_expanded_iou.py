import os, glob, json
from PIL import Image

def load_canvas_mask(filepath):
    im = Image.open(filepath).convert('RGBA')
    _, _, _, a = im.split()
    bbox = a.getbbox()
    if not bbox:
        return None
    cropped_a = a.crop(bbox)
    w, h = cropped_a.size
    scale = min(60.0 / w, 60.0 / h)
    new_w = max(1, int(w * scale))
    new_h = max(1, int(h * scale))
    resized = cropped_a.resize((new_w, new_h), Image.Resampling.BILINEAR)
    canvas = Image.new('L', (64, 64), 0)
    canvas.paste(resized, ((64 - new_w) // 2, (64 - new_h) // 2))
    pixels = set()
    for idx, val in enumerate(canvas.getdata()):
        if val > 64:
            pixels.add(idx)
    return pixels

masks = {}
for f in glob.glob('images/loot/*.webp'):
    slug = os.path.basename(f).replace('.webp', '')
    m = load_canvas_mask(f)
    if m:
        masks[slug] = m

print(f"Total masks loaded: {len(masks)}")

# Candidate list of 94 items
EXPANDED_POOL = [
    # 1. Coffres (8)
    "coffre-de-capitaine",
    "coffre-des-mille-grogs",
    "coffre-de-rage",
    "coffre-de-place-forte",
    "coffre-des-legendes",
    "coffre-du-tribut-banni",
    "coffre-du-chant-de-sirene",
    "prime-de-la-mort", # (Most expensive Reaper chest: 10,000 gold!)

    # 2. Crânes (7)
    "crane-recherche-abject",
    "crane-des-vents-des-cendres",
    "crane-du-chant-de-sirene-malefique",
    "crane-du-destin",
    "crane-darmes",
    "vieux-crane",
    "crane-du-collectionneur-dor",

    # 3. Reliques & Artéfacts (21)
    "huche-en-bronze",
    "coupe-argentee",
    "calice-dore",
    "reliquaire-dore",
    "relique-inimitable",
    "coupe-ancienne",
    "coupe-hurlante",
    "cruchon-elabore",
    "carafe-decoree",
    "buire-denchantement",
    "graal-de-magma",
    "couronne-de-flammes",
    "receptacle-ouvrage",
    "tablette-runique-ancienne-bannie",
    "talisman-de-grande-fortune", # (Most expensive talisman: 3,800 gold!)
    "reliquaire-prospere-du-collectionneur", # (Most expensive reliquary: 3,200 gold!)
    "urne-de-maitre-de-la-faucheuse", # (Most expensive reaper urn: 2,500 gold!)
    "jarre-dencens-dathena",
    "urne-de-fortune-legendaire",
    "berceau-de-la-vertu",
    "relique-dathena",

    # 4. Armes & Curiosités (18)
    "tridents-des-sombres-marees",
    "epee-des-ames",
    "lance-de-chasse",
    "canon-de-rage",
    "cle-du-chant-de-sirene",
    "cle-de-capitaine",
    "cle-de-cache-en-or", # (Most expensive vault key: 4,000 gold!)
    "cle-des-cendres",
    "tabouret",
    "part-du-diable",
    "peinture-doree-du-collectionneur",
    "peinture-exquise-du-contrebandier",
    "chronique-de-contrebandier",
    "parchemin-des-eaux-cartographiees",
    "poupee-de-damnation",
    "effigie-de-mutinerie",
    "tome-des-maledictions-i",
    "journal-de-marchand-banni",
    "pavillon-demissaire-brise-le-votre",
    "present-genereux",
    "vestige-du-pouvoir",

    # 5. Caisses Marchandes (6)
    "caisse-de-mineraux-extraordinaires", # (Most expensive flat trade crate: 3,000 gold!)
    "caisse-de-bouteilles-de-rhum-de-lavidite-doree",
    "caisse-de-plantes-exotiques",
    "caisse-de-tissu-elegant",
    "bouteilles-de-cognac-dhorizons-lointains",
    "caisses-dossements-et-de-guenilles-rouge",

    # 6. Enclos d'animaux (3)
    "cochon",
    "poule",
    "serpent",

    # 7. Barils explosifs (2)
    "baril-de-poudre-de-place-forte", # (Most expensive stronghold keg: 3,500 gold!)
    "baril-dancienne-pourdre-noire",

    # 8. Joyaux & Profondeurs (4)
    "rubis-de-sirene", # (Most expensive mermaid gem: 2,000 gold!)
    "souffle-de-la-mer-rubis", # (Most expensive breath: 8,000 gold!)
    "oeil-malefique",
    "oeil-des-ames",

    # 9. Hunter's Call (9)
    "oeil-de-kraken-monstrueux", # (Most expensive kraken eye: 4,000 gold!)
    "defense-de-sanglier-immaculee", # (Most expensive tusk: 1,200 gold!)
    "requin",
    "megalodon",
    "dent-effroyable-de-megalodon", # (Most expensive tooth: 1,800 gold!)
    "kraken",
    "aretes",
    "vieille-botte",
    "vieux-chapeau",

    # 10. Projectiles & Boulets (5)
    "boulet-de-canon",
    "boulet-chaine",
    "bombe-a-dispersion",
    "bombe-incendiaire",
    "invocateur-de-squelettes",

    # 11. Nourriture & Fruits (5)
    "banane",
    "noix-de-coco",
    "grenade-fruit",
    "mangue",
    "ananas",

    # 12. Nourriture & Viandes (1)
    "morceau-de-poulet",

    # 13. Appâts (3)
    "asticots",
    "vers-de-terre",
    "sangsues",
]

print(f"Total candidate items: {len(EXPANDED_POOL)}")

missing = [x for x in EXPANDED_POOL if x not in masks]
print(f"Missing masks: {missing}")

conflicts = []
for i in range(len(EXPANDED_POOL)):
    for j in range(i + 1, len(EXPANDED_POOL)):
        p1, p2 = EXPANDED_POOL[i], EXPANDED_POOL[j]
        if p1 in masks and p2 in masks:
            iou = len(masks[p1] & masks[p2]) / len(masks[p1] | masks[p2])
            if iou > 0.88:
                conflicts.append((iou, p1, p2))

conflicts.sort(key=lambda x: -x[0])
print(f"Conflicts > 88%: {len(conflicts)}")
for iou, p1, p2 in conflicts:
    print(f"  {iou*100:5.1f}% | {p1:35s} <--> {p2}")
